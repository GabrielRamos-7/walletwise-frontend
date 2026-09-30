import type { GoalSummary } from "./goals";

/**
 * Statuses are derived on every render, never stored — a contribution changes
 * the balance, which changes the drift, which can change the status. Ported
 * from the design's `derive()`/`status()`; the order of the checks is the
 * definition, not a detail.
 */
export type GoalStatusKind =
  | "done"
  | "none"
  | "new"
  | "due"
  | "ahead"
  | "behind"
  | "on";

/** A goal counts as off-pace only once it drifts past 3% of its target. */
const DRIFT_TOLERANCE = 0.03;

/** Months left at or under this reads as "Prazo próximo". */
const DUE_SOON_MONTHS = 2;

export const statusLabels: Record<GoalStatusKind, string> = {
  done: "Concluída",
  none: "Sem prazo",
  new: "Recém-criada",
  due: "Prazo próximo",
  ahead: "Acima do ritmo",
  behind: "Abaixo do ritmo",
  on: "No ritmo",
};

export type GoalDerived = {
  current: number;
  target: number;
  remaining: number;
  /** Capped at 100 for the bar; the drawer's own percent is not capped. */
  progressPct: number;
  /** Where the user should be today, as a percentage. Null without a deadline. */
  expectedPct: number | null;
  /** current − expected. Zero when there is no deadline to compare against. */
  drift: number;
  monthsLeft: number | null;
  kind: GoalStatusKind;
};

export function deriveGoal(goal: GoalSummary): GoalDerived {
  const current = Number(goal.currentAmount);
  const target = Number(goal.targetAmount);
  const remaining = Math.max(0, target - current);
  const monthsLeft =
    goal.timeLeft === null
      ? null
      : goal.timeLeft.unit === "MONTHS"
        ? goal.timeLeft.value
        : 0;

  const expected =
    goal.expectedContributionToDate === null
      ? null
      : Number(goal.expectedContributionToDate);

  const expectedPct =
    expected === null || target === 0
      ? null
      : Math.min(100, (expected / target) * 100);

  const drift = expected === null ? 0 : current - expected;

  return {
    current,
    target,
    remaining,
    progressPct: target === 0 ? 0 : Math.min(100, (current / target) * 100),
    expectedPct,
    drift,
    monthsLeft,
    kind: kindOf(goal, { current, target, drift, monthsLeft }),
  };
}

function kindOf(
  goal: GoalSummary,
  {
    current,
    target,
    drift,
    monthsLeft,
  }: { current: number; target: number; drift: number; monthsLeft: number | null },
): GoalStatusKind {
  if (current >= target) return "done";
  if (goal.deadline === null) return "none";
  // Nothing contributed and no month elapsed yet: there is no pace to judge.
  if (current === 0 && Number(goal.expectedContributionToDate ?? 0) === 0) {
    return "new";
  }
  if (monthsLeft !== null && monthsLeft <= DUE_SOON_MONTHS) return "due";
  if (drift > target * DRIFT_TOLERANCE) return "ahead";
  if (drift < -target * DRIFT_TOLERANCE) return "behind";
  return "on";
}

/** The five filter pills, each covering one or more derived statuses. */
export const GOAL_FILTERS = [
  { id: "todas", label: "Todas", kinds: null },
  { id: "no-ritmo", label: "No ritmo", kinds: ["on", "ahead"] },
  { id: "abaixo", label: "Abaixo do ritmo", kinds: ["behind"] },
  { id: "sem-prazo", label: "Sem prazo", kinds: ["none"] },
  { id: "concluidas", label: "Concluídas", kinds: ["done"] },
] as const satisfies readonly {
  id: string;
  label: string;
  kinds: readonly GoalStatusKind[] | null;
}[];

export type GoalFilterId = (typeof GOAL_FILTERS)[number]["id"];

export function isFilterId(value: string | undefined): value is GoalFilterId {
  return GOAL_FILTERS.some((filter) => filter.id === value);
}

export function matchesFilter(kind: GoalStatusKind, id: GoalFilterId) {
  const filter = GOAL_FILTERS.find((entry) => entry.id === id);
  if (!filter || filter.kinds === null) return true;
  return (filter.kinds as readonly GoalStatusKind[]).includes(kind);
}

/**
 * The headline above the list. Counts only ACTIVE goals, and only those with a
 * deadline can be behind — a goal with no plan cannot be off it.
 */
export function headlineFor(derived: GoalDerived[], activeCount: number) {
  const behind = derived.filter((entry) => entry.kind === "behind").length;

  if (behind === 0) {
    return `Todas as suas ${activeCount} metas ativas estão no ritmo planejado.`;
  }

  if (behind === 1) {
    return `Uma das ${activeCount} metas ativas está abaixo do ritmo planejado. As demais seguem no plano.`;
  }

  return `${behind} das ${activeCount} metas ativas estão abaixo do ritmo planejado. As demais seguem no plano.`;
}
