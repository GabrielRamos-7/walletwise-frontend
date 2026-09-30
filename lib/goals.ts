import type { TransactionRow } from "./api/transactions";

/**
 * Goal types and constants, kept apart from `lib/api/goals.ts` because the
 * client components need the icon and colour lists at runtime, and that module
 * imports `next/headers` — which cannot cross into a client bundle.
 */

/** The seven glyphs the Nova meta form offers, in the artboard's order. */
export const GOAL_ICONS = [
  "shield",
  "plane",
  "laptop",
  "home",
  "book",
  "car",
  "box",
] as const;

export type GoalIcon = (typeof GOAL_ICONS)[number];

export const GOAL_COLORS = [
  "c1",
  "c2",
  "c3",
  "c4",
  "c5",
  "c6",
  "c7",
  "c8",
] as const;

export type GoalColor = (typeof GOAL_COLORS)[number];

/** Months while there is a month or more to run, weeks below that. */
export type GoalTimeLeft = {
  unit: "MONTHS" | "WEEKS";
  value: number;
  /** Exact days left; negative once overdue. */
  days: number;
  overdue: boolean;
};

/**
 * Decimal columns cross the wire as strings. `currentAmount` is derived
 * server-side — `initialAmount` plus every linked contribution — so it moves
 * whenever the ledger does.
 */
export type GoalSummary = {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  icon: GoalIcon;
  color: GoalColor;
  targetAmount: string;
  initialAmount: string;
  currentAmount: string;
  deadline: string | null;
  status: "ACTIVE" | "COMPLETED" | "CANCELLED";
  createdAt: string;
  updatedAt: string;
  timeLeft: GoalTimeLeft | null;
  /** All four are null when the goal has no deadline to schedule against. */
  requiredMonthlyContribution: string | null;
  requiredWeeklyContribution: string | null;
  plannedMonthlyContribution: string | null;
  expectedContributionToDate: string | null;
};

export type GoalDetail = GoalSummary & {
  remainingAmount: string;
  /** Not capped: an overfunded goal reports above 100. */
  completionPercentage: number;
  contributions: TransactionRow[];
};
