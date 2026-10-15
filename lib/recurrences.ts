import type {
  PaymentMethod,
  RecurrenceFrequency,
  RecurrentType,
  TransactionCategory,
} from "./labels";

/**
 * Shared recurrence types and date helpers. Kept apart from
 * `lib/api/recurrent-transactions.ts` so client components can reach them
 * without dragging `next/headers` into the browser bundle - the same split as
 * `lib/goals.ts`.
 *
 * Occurrence dates are UTC midnight on the API, so every date here is read by
 * slicing the ISO string - `new Date(iso)` would shift it a day west of GMT.
 */

/** Decimal columns cross the wire as strings. */
export type RecurrentTransaction = {
  id: string;
  accountId: string;
  name: string;
  type: RecurrentType;
  amount: string;
  category: TransactionCategory;
  paymentMethod: PaymentMethod;
  frequency: RecurrenceFrequency;
  dayOfMonth: number;
  startDate: string;
  endDate: string | null;
  lastGeneratedDate: string | null;
  active: boolean;
  /** Null while paused, or once the rule has ended. */
  nextOccurrence: string | null;
};

export type RecurrenceOccurrence = {
  date: string;
  recurrentTransactionId: string;
  name: string;
  type: "DEPOSIT" | "EXPENSE";
  amount: string;
  category: TransactionCategory;
  generated: boolean;
};

/** The month figures cover active rules only. */
export type RecurrencesResponse = {
  /** "2026-10" */
  month: string;
  summary: {
    earnings: string;
    expenses: string;
    total: string;
    /** Expenses from today to the end of the month: the design's "A pagar". */
    upcomingExpenses: string;
    futureTotal: string;
  };
  /** This month's expenses by category, largest first. */
  categories: { category: TransactionCategory; amount: string }[];
  occurrences: RecurrenceOccurrence[];
  /** Every rule, active and paused, by next occurrence. */
  recurrentTransactions: RecurrentTransaction[];
};

const pad = (value: number) => String(value).padStart(2, "0");

export function daysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate();
}

/** "2026-10-14" -> its "YYYY-MM-DD" part, whatever time follows it. */
export function isoDay(iso: string) {
  return iso.slice(0, 10);
}

/** 1-12, read off the ISO string. */
export function monthOf(iso: string) {
  return Number(iso.slice(5, 7));
}

/** "jan", "fev"… without the trailing dot pt-BR puts on short months. */
export function shortMonthName(month: number) {
  return new Date(2000, month - 1, 1)
    .toLocaleDateString("pt-BR", { month: "short" })
    .replace(".", "");
}

export function longMonthName(month: number) {
  return new Date(2000, month - 1, 1).toLocaleDateString("pt-BR", {
    month: "long",
  });
}

/** "Mensal · dia 10" / "Anual · 8 de jan" */
export function frequencyLabel(rule: RecurrentTransaction) {
  return rule.frequency === "MONTHLY"
    ? `Mensal · dia ${rule.dayOfMonth}`
    : `Anual · ${rule.dayOfMonth} de ${shortMonthName(monthOf(rule.startDate))}`;
}

/**
 * The first date on or after `todayIso` that falls on `day` (clamped to the
 * month's length) - in `month` too, for an annual rule. This is what a new
 * rule's startDate is, since the form picks a day rather than a date.
 */
export function nextStartDate(
  frequency: RecurrenceFrequency,
  day: number,
  month: number,
  todayIso: string,
) {
  const [year, currentMonth] = todayIso.split("-").map(Number);

  const candidate = (y: number, m: number) => {
    // Normalise a month past 12 into the following year.
    const date = new Date(y, m - 1, 1);
    const yy = date.getFullYear();
    const mm = date.getMonth() + 1;
    return `${yy}-${pad(mm)}-${pad(Math.min(day, daysInMonth(yy, mm)))}`;
  };

  if (frequency === "MONTHLY") {
    const thisMonth = candidate(year, currentMonth);
    return thisMonth >= todayIso ? thisMonth : candidate(year, currentMonth + 1);
  }

  const thisYear = candidate(year, month);
  return thisYear >= todayIso ? thisYear : candidate(year + 1, month);
}
