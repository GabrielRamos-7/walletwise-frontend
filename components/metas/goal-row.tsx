"use client";

import { PencilIcon, Trash2Icon } from "lucide-react";
import { GoalIconTile } from "./goal-icon";
import { GoalProgress } from "./goal-progress";
import type { GoalSummary } from "@/lib/goals";
import { formatBRL } from "@/lib/format";
import { statusLabels, type GoalDerived } from "@/lib/goal-status";

/**
 * The pace line under the amount: what to put aside each month and how long is
 * left, or why neither applies.
 */
function paceLine(goal: GoalSummary, derived: GoalDerived) {
  if (derived.kind === "done") return "objetivo atingido";

  const perMonth = goal.requiredMonthlyContribution;

  if (goal.deadline === null) {
    const planned = goal.plannedMonthlyContribution;
    return planned
      ? `${formatBRL(Number(planned))}/mês · sem prazo`
      : "sem prazo";
  }

  if (!perMonth) return "sem prazo";

  const months = derived.monthsLeft ?? 0;
  const left =
    goal.timeLeft?.overdue === true
      ? "prazo vencido"
      : months > 0
        ? `${months} ${months === 1 ? "mês" : "meses"}`
        : `${goal.timeLeft?.value ?? 0} semanas`;

  return `${formatBRL(Number(perMonth))}/mês · ${left}`;
}

export function GoalRow({
  goal,
  derived,
  selected,
  onSelect,
  onEdit,
  onDelete,
}: {
  goal: GoalSummary;
  derived: GoalDerived;
  selected: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    /* The row opens the drawer and also carries its own actions, so the
       clickable area is a button spanning the content columns rather than the
       whole row - a button cannot contain the edit and delete buttons. */
    <li
      className="grid grid-cols-[34px_1fr_180px_auto] items-center gap-4 border-b border-ww-row-border px-[22px] py-[18px] last:border-b-0 hover:bg-ww-row-hover max-[767px]:grid-cols-[34px_1fr_auto]"
      style={{
        borderLeft: `3px solid ${selected ? "var(--ww-accent)" : "transparent"}`,
      }}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className="col-span-3 grid cursor-pointer grid-cols-subgrid items-center gap-4 text-left max-[767px]:col-span-2"
      >
        <GoalIconTile icon={goal.icon} color={goal.color} />

        <span className="flex min-w-0 flex-col gap-1.5">
          <span className="truncate text-[14px] font-extrabold text-ww-text">
            {goal.name}
          </span>
          {/* Every status renders neutral by design - the colour on this row
              belongs to the goal, and must not double as a verdict. */}
          <span className="text-[12px] font-semibold text-ww-muted">
            {statusLabels[derived.kind]}
          </span>
          <GoalProgress
            progressPct={derived.progressPct}
            expectedPct={derived.expectedPct}
            color={goal.color}
          />
        </span>

        <span className="flex flex-col items-end gap-1 max-[767px]:col-span-2 max-[767px]:items-start">
          <span className="text-[15px] font-extrabold tabular-nums">
            {formatBRL(derived.current)}{" "}
            <span className="text-[12px] font-semibold text-ww-muted">
              de {formatBRL(derived.target)}
            </span>
          </span>
          <span className="text-[12px] text-ww-muted-2">
            {paceLine(goal, derived)}
          </span>
        </span>
      </button>

      <span className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label={`Editar ${goal.name}`}
          title="Editar"
          onClick={onEdit}
          className="flex size-[26px] cursor-pointer items-center justify-center rounded-lg text-ww-muted hover:bg-ww-subtle hover:text-ww-text"
        >
          <PencilIcon className="size-[14px]" aria-hidden />
        </button>

        <button
          type="button"
          aria-label={`Excluir ${goal.name}`}
          title="Excluir"
          onClick={onDelete}
          className="flex size-[26px] cursor-pointer items-center justify-center rounded-lg text-ww-muted hover:bg-ww-subtle hover:text-ww-neg"
        >
          <Trash2Icon className="size-[14px]" aria-hidden />
        </button>
      </span>
    </li>
  );
}
