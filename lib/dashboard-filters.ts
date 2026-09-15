import { toIsoDate, toMonthKey } from "./format";
import { currentMonth } from "./transaction-filters";

/**
 * The dashboard carries two independent chart scopes plus the account
 * selection, all in the URL so the server component stays the single place the
 * API query is derived from — the same arrangement as `transaction-filters.ts`.
 *
 * Each chart is either anchored on a month (stepped with the arrows) or pinned
 * to an explicit month range (picked in the calendar). Modelling that as a
 * union keeps "one or the other" structural rather than a rule to remember.
 */
export type ChartScope =
  | { mode: "month"; month: string }
  | { mode: "range"; from: string; to: string };

export type Granularity = "MONTHLY" | "DAILY";

export type DashboardFilter = {
  accountId: string | null;
  granularity: Granularity;
  line: ChartScope;
  category: ChartScope;
};

/** Months the line chart covers by default, matching the API's own default. */
export const DEFAULT_LINE_MONTHS = 4;

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function readOne(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function readMonth(value: string | string[] | undefined) {
  const month = readOne(value);
  return month && MONTH_PATTERN.test(month) ? month : null;
}

/** A month scope unless both ends of a valid range are present. */
function readScope(
  searchParams: Record<string, string | string[] | undefined>,
  monthKey: string,
  fromKey: string,
  toKey: string,
): ChartScope {
  const from = readMonth(searchParams[fromKey]);
  const to = readMonth(searchParams[toKey]);

  if (from && to && from <= to) return { mode: "range", from, to };

  return { mode: "month", month: readMonth(searchParams[monthKey]) ?? currentMonth() };
}

/**
 * Reads the filter out of the URL. Anything malformed falls back to a default
 * rather than throwing — a hand-edited query string should not 500 the page.
 */
export function parseDashboardFilter(searchParams: {
  [key: string]: string | string[] | undefined;
}): DashboardFilter {
  const account = readOne(searchParams.account);

  return {
    accountId: account && UUID_PATTERN.test(account) ? account : null,
    granularity: readOne(searchParams.g) === "diario" ? "DAILY" : "MONTHLY",
    line: readScope(searchParams, "lineMonth", "lineFrom", "lineTo"),
    category: readScope(searchParams, "catMonth", "catFrom", "catTo"),
  };
}

/**
 * Writes the filter back to the URL. Every key it owns is set or deleted on
 * every call, so switching a chart from a range back to a month cannot leave a
 * stale `from`/`to` behind.
 */
export function applyDashboardFilter(
  params: URLSearchParams,
  filter: DashboardFilter,
) {
  for (const key of [
    "account",
    "g",
    "lineMonth",
    "lineFrom",
    "lineTo",
    "catMonth",
    "catFrom",
    "catTo",
  ]) {
    params.delete(key);
  }

  if (filter.accountId) params.set("account", filter.accountId);
  if (filter.granularity === "DAILY") params.set("g", "diario");

  writeScope(params, filter.line, "lineMonth", "lineFrom", "lineTo");
  writeScope(params, filter.category, "catMonth", "catFrom", "catTo");

  return params;
}

function writeScope(
  params: URLSearchParams,
  scope: ChartScope,
  monthKey: string,
  fromKey: string,
  toKey: string,
) {
  if (scope.mode === "range") {
    params.set(fromKey, scope.from);
    params.set(toKey, scope.to);
    return;
  }

  // The current month is the default: omitting it keeps the URL clean.
  if (scope.month !== currentMonth()) params.set(monthKey, scope.month);
}

/** First day of a "2026-09" month. */
export function monthStart(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(year, monthNumber - 1, 1);
}

/** Last day of a "2026-09" month — day 0 of the next month. */
export function monthEnd(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(year, monthNumber, 0);
}

/**
 * Builds the API query. The endpoint requires both anchor months even when an
 * explicit range supersedes them, so a month is always sent; the range keys are
 * added on top and win inside the controller.
 */
export function toApiQuery(filter: DashboardFilter) {
  const params = new URLSearchParams();

  params.set("rangeType", filter.granularity);
  params.set("monthLineChart", anchorMonth(filter.line));
  params.set("monthCategoryChart", anchorMonth(filter.category));

  if (filter.line.mode === "range") {
    params.set("lineRangeStartDate", toIsoDate(monthStart(filter.line.from)));
    params.set("lineRangeEndDate", toIsoDate(monthEnd(filter.line.to)));
  }

  if (filter.category.mode === "range") {
    params.set(
      "categoryRangeStartDate",
      toIsoDate(monthStart(filter.category.from)),
    );
    params.set("categoryRangeEndDate", toIsoDate(monthEnd(filter.category.to)));
  }

  if (filter.accountId) params.set("accountId", filter.accountId);

  return params;
}

/** The month a scope is centred on: its own, or the end of its range. */
export function anchorMonth(scope: ChartScope) {
  return scope.mode === "range" ? scope.to : scope.month;
}

/**
 * Steps a scope by whole months. A range slides both ends so its width holds;
 * a month moves on its own. Neither walks into the future.
 */
export function shiftScope(scope: ChartScope, delta: number): ChartScope {
  if (scope.mode === "range") {
    const to = shiftMonthKey(scope.to, delta);
    // Clamped `to` would otherwise squeeze the range; move both by the amount
    // the end actually travelled.
    const applied = monthsBetween(scope.to, to);
    return { mode: "range", from: shiftMonthKey(scope.from, applied), to };
  }

  return { mode: "month", month: shiftMonthKey(scope.month, delta) };
}

/** Months from `a` to `b`, signed. */
export function monthsBetween(a: string, b: string) {
  const [yearA, monthA] = a.split("-").map(Number);
  const [yearB, monthB] = b.split("-").map(Number);
  return (yearB - yearA) * 12 + (monthB - monthA);
}

/**
 * Steps a month key, capped at the current month — the design does not let the
 * user page into a future with no data. Mirrors `shiftMonth` in
 * `transaction-filters.ts`, kept separate because that one is bound to the
 * transactions filter's own string format.
 */
export function shiftMonthKey(month: string, delta: number) {
  const [year, monthNumber] = month.split("-").map(Number);
  const shifted = new Date(year, monthNumber - 1 + delta, 1);
  const now = new Date();
  const cap = new Date(now.getFullYear(), now.getMonth(), 1);

  return toMonthKey(shifted > cap ? cap : shifted);
}

/**
 * The months a line-chart scope covers, oldest first. Drives both the x-axis
 * fill and the range label; monthly mode with no explicit range shows the last
 * `DEFAULT_LINE_MONTHS` ending on the anchor, matching the API.
 */
export function lineMonths(scope: ChartScope) {
  const end = anchorMonth(scope);
  const span =
    scope.mode === "range"
      ? monthsBetween(scope.from, scope.to) + 1
      : DEFAULT_LINE_MONTHS;

  return Array.from({ length: span }, (_, index) =>
    shiftMonthKeyUncapped(end, index - span + 1),
  );
}

/** Same as `shiftMonthKey` without the future cap — used to walk a range the
 *  user already chose, which the cap must not silently reshape. */
function shiftMonthKeyUncapped(month: string, delta: number) {
  const [year, monthNumber] = month.split("-").map(Number);
  return toMonthKey(new Date(year, monthNumber - 1 + delta, 1));
}

/** Every day of a month as an ISO date, for filling the daily x-axis. */
export function daysInMonth(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  const count = new Date(year, monthNumber, 0).getDate();

  return Array.from({ length: count }, (_, index) =>
    toIsoDate(new Date(year, monthNumber - 1, index + 1)),
  );
}
