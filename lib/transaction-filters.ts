import { toMonthKey } from "./format";

/**
 * The month stepper, the months slider, and the date-range picker are three
 * inputs to ONE date filter, never two at once (tasks/task1.md). Modelling that
 * as a tagged union — rather than three independent values — is what makes the
 * "reset the others" rule structural: there is no representable state where two
 * modes are half-active.
 */
export type DateFilter =
  | { mode: "month"; month: string }
  | { mode: "slider"; month: string; monthsBack: number }
  | { mode: "range"; from: string; to: string };

/** The slider is 0-indexed and labelled `value + 1` months. */
export const SLIDER_MAX = 11;

export const MAX_MONTHS_BACK = SLIDER_MAX + 1;

export function currentMonth() {
  return toMonthKey(new Date());
}

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function readOne(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Reads the filter out of the URL. Anything malformed falls back to the default
 * month view rather than erroring — a hand-edited query string should not be
 * able to 500 the page.
 */
export function parseDateFilter(searchParams: {
  [key: string]: string | string[] | undefined;
}): DateFilter {
  const from = readOne(searchParams.from);
  const to = readOne(searchParams.to);

  if (from && to && DATE_PATTERN.test(from) && DATE_PATTERN.test(to) && from <= to) {
    return { mode: "range", from, to };
  }

  const rawMonth = readOne(searchParams.month);
  const month = rawMonth && MONTH_PATTERN.test(rawMonth) ? rawMonth : currentMonth();

  const monthsBack = Number(readOne(searchParams.monthsBack));
  if (Number.isInteger(monthsBack) && monthsBack > 1 && monthsBack <= MAX_MONTHS_BACK) {
    return { mode: "slider", month, monthsBack };
  }

  return { mode: "month", month };
}

/**
 * Writes the filter back to the URL. Every date key is set or deleted on every
 * call, so switching modes cannot leave a stale `monthsBack` or `from` behind.
 * That single guarantee is the whole reset rule.
 */
export function applyDateFilter(params: URLSearchParams, filter: DateFilter) {
  params.delete("month");
  params.delete("monthsBack");
  params.delete("from");
  params.delete("to");

  if (filter.mode === "range") {
    params.set("from", filter.from);
    params.set("to", filter.to);
    return params;
  }

  // The default month is implicit: omitting it keeps the URL clean.
  if (filter.month !== currentMonth()) params.set("month", filter.month);
  if (filter.mode === "slider") params.set("monthsBack", String(filter.monthsBack));

  return params;
}

/**
 * Builds the API query. `month` and `monthsBack` are required by the endpoint's
 * schema even in range mode, where the controller ignores them in favour of the
 * explicit range.
 */
export function toApiQuery(filter: DateFilter, accountName?: string) {
  const params = new URLSearchParams();

  if (filter.mode === "range") {
    params.set("month", currentMonth());
    params.set("monthsBack", "1");
    params.set("rangeStartDate", filter.from);
    params.set("rangeEndDate", filter.to);
  } else {
    params.set("month", filter.month);
    params.set("monthsBack", String(filter.mode === "slider" ? filter.monthsBack : 1));
  }

  if (accountName) params.set("financialAccountName", accountName);

  return params;
}

/** Steps the selected month, clamped so the user cannot walk into the future. */
export function shiftMonth(month: string, delta: number) {
  const [year, monthNumber] = month.split("-").map(Number);
  const shifted = new Date(year, monthNumber - 1 + delta, 1);
  const now = new Date();
  const capped = shifted > new Date(now.getFullYear(), now.getMonth(), 1)
    ? new Date(now.getFullYear(), now.getMonth(), 1)
    : shifted;
  return toMonthKey(capped);
}

export function isCurrentMonth(month: string) {
  return month === currentMonth();
}
