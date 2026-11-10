import type {
  PaymentMethod,
  RecurrenceFrequency,
  TransactionCategory,
  TransactionType,
} from "./labels";
import { toIsoDate } from "./format";

/**
 * Calendário types and pure helpers, client-safe - the server fetch lives in
 * `lib/api/calendar.ts`. Dates arrive as UTC-midnight ISO strings, so day
 * arithmetic here runs in UTC on "YYYY-MM-DD" keys and never through local
 * `Date` parsing, which would shift a day west of GMT.
 */

/** The picker order; each is a palette token, resolved by `colorVar`. */
export const EVENT_COLORS = [
  "c5",
  "c6",
  "c8",
  "c3",
  "c1",
  "e-blue",
  "c7",
  "e-green",
  "e-lime",
  "e-amber",
  "e-orange",
  "e-red",
  "e-rose",
  "e-pink",
  "e-slate",
] as const;

export type EventColor = (typeof EVENT_COLORS)[number];

/** A palette token ("c5", "e-blue", a goal's "c1"…) as a themed colour. */
export function colorVar(token: string) {
  return `var(--ww-${token})`;
}

export type CalendarTransaction = {
  /** "projected:{rule}:{date}" for an occurrence that has no row yet. */
  id: string;
  name: string;
  date: string;
  amount: string;
  type: TransactionType;
  category: TransactionCategory;
  paymentMethod: PaymentMethod;
  accountId: string;
  accountName: string;
  recurrentTransactionId: string | null;
  frequency: RecurrenceFrequency | null;
  /** An upcoming recurrence occurrence: the design's "previsto". */
  projected: boolean;
};

export type CalendarDay = {
  /** Deposits minus expenses; transfers and investments leave it alone. */
  total: string;
  transactions: CalendarTransaction[];
};

export type CalendarEvent = {
  id: string;
  title: string;
  startDate: string;
  /** Inclusive. */
  endDate: string;
  color: EventColor;
};

export type CalendarGoal = {
  id: string;
  name: string;
  color: string;
  /** When the goal was created. */
  start: string;
  /** Its deadline. */
  end: string;
};

export type CalendarResponse = {
  month: string;
  gridStart: string;
  /** Exclusive. */
  gridEnd: string;
  /** Keyed by "YYYY-MM-DD"; days without transactions are absent. */
  transactions: Record<string, CalendarDay>;
  events: CalendarEvent[];
  goals: CalendarGoal[];
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function isoDay(iso: string) {
  return iso.slice(0, 10);
}

function toUtc(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}

export function addDays(iso: string, days: number) {
  return new Date(toUtc(iso) + days * DAY_MS).toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string) {
  return Math.round((toUtc(to) - toUtc(from)) / DAY_MS);
}

/** "2026-10" moved by `delta` months. */
export function shiftMonth(month: string, delta: number) {
  const [year, monthNumber] = month.split("-").map(Number);
  const date = new Date(Date.UTC(year, monthNumber - 1 + delta, 1));
  return date.toISOString().slice(0, 7);
}

/** "Outubro 2026" - the design's H1, without the "de". */
export function monthTitle(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  const name = new Date(year, monthNumber - 1, 1).toLocaleDateString("pt-BR", {
    month: "long",
  });
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${year}`;
}

/** "17 set" */
export function shortDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  const name = new Date(year, month - 1, 1)
    .toLocaleDateString("pt-BR", { month: "short" })
    .replace(".", "");
  return `${day} ${name}`;
}

export type GridDay = { iso: string; day: number; inMonth: boolean };

/** Monday-start weeks covering the server's grid range. */
export function buildWeeks(data: CalendarResponse): GridDay[][] {
  const start = isoDay(data.gridStart);
  const total = daysBetween(start, isoDay(data.gridEnd));
  const weeks: GridDay[][] = [];

  for (let index = 0; index < total; index++) {
    const iso = addDays(start, index);
    if (index % 7 === 0) weeks.push([]);
    weeks[weeks.length - 1].push({
      iso,
      day: Number(iso.slice(8, 10)),
      inMonth: iso.startsWith(data.month),
    });
  }

  return weeks;
}

export type Span = {
  kind: "event" | "goal";
  id: string;
  name: string;
  color: string;
  start: string;
  end: string;
};

export function spansOf(data: CalendarResponse): Span[] {
  return [
    ...data.goals.map((goal) => ({
      kind: "goal" as const,
      id: goal.id,
      name: goal.name,
      color: goal.color,
      // `start` is the goal's createdAt - an instant, not a stored date - so
      // its day is the local one; slicing it would read the UTC day.
      start: toIsoDate(new Date(goal.start)),
      end: isoDay(goal.end),
    })),
    ...data.events.map((event) => ({
      kind: "event" as const,
      id: event.id,
      name: event.title,
      color: event.color,
      start: isoDay(event.startDate),
      end: isoDay(event.endDate),
    })),
  ];
}

export type PlacedSpan = Span & {
  startCol: number;
  endCol: number;
  lane: number;
  /** The range carries on from the previous week / into the next one. */
  continuesBefore: boolean;
  continuesAfter: boolean;
};

/**
 * Lays one week's spans out in lanes, greedily: goals first, then by start
 * column, then the longest first, each into the lowest lane that is free
 * across all of its columns.
 */
export function placeSpans(week: GridDay[], spans: Span[]) {
  const weekStart = week[0].iso;
  const weekEnd = week[week.length - 1].iso;

  const inWeek = spans
    .filter((span) => span.start <= weekEnd && span.end >= weekStart)
    .map((span) => ({
      ...span,
      startCol: Math.max(0, daysBetween(weekStart, span.start)),
      endCol: Math.min(6, daysBetween(weekStart, span.end)),
      continuesBefore: span.start < weekStart,
      continuesAfter: span.end > weekEnd,
    }))
    .sort(
      (a, b) =>
        Number(a.kind === "event") - Number(b.kind === "event") ||
        a.startCol - b.startCol ||
        b.endCol - b.startCol - (a.endCol - a.startCol),
    );

  const lanes: boolean[][] = [];
  const placed: PlacedSpan[] = inWeek.map((span) => {
    let lane = lanes.findIndex((used) =>
      used.slice(span.startCol, span.endCol + 1).every((taken) => !taken),
    );
    if (lane === -1) {
      lane = lanes.length;
      lanes.push(Array(7).fill(false));
    }
    for (let col = span.startCol; col <= span.endCol; col++)
      lanes[lane][col] = true;
    return { ...span, lane };
  });

  return { placed, laneCount: lanes.length };
}

/** Signed value of one transaction, for display: transfers stay unsigned. */
export function signedValue(transaction: CalendarTransaction) {
  const value = Number(transaction.amount);
  if (transaction.type === "DEPOSIT") return value;
  if (transaction.type === "BANK_TRANSFER") return null;
  return -value;
}
