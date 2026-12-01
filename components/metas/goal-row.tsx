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
    <li className={`grow ${selected ? "sel" : ""}`}>
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className="open"
      >
        <GoalIconTile icon={goal.icon} color={goal.color} size={40} />

        <span className="flex min-w-0 flex-col gap-1.5">
          <span className="truncate text-[14px] font-extrabold">
            {goal.name}
          </span>
          {/* Every status renders neutral by design - the colour on this row
              belongs to the goal, and must not double as a verdict. */}
          <span className="text-[12px] font-semibold text-gray-400">
            {statusLabels[derived.kind]}
          </span>
          <GoalProgress
            progressPct={derived.progressPct}
            expectedPct={derived.expectedPct}
            color={goal.color}
          />
        </span>

        <span className="amt flex flex-col items-end gap-1">
          <span className="tnum text-[15px] font-extrabold">
            {formatBRL(derived.current)}{" "}
            <span className="text-[12px] font-semibold text-gray-400">
              de {formatBRL(derived.target)}
            </span>
          </span>
          <span className="text-[12px] text-gray-500">
            {paceLine(goal, derived)}
          </span>
        </span>
      </button>

      <span className="flex items-center gap-1">
        <button
          type="button"
          aria-label={`Editar ${goal.name}`}
          title="Editar"
          onClick={onEdit}
          className="icon-btn"
        >
          <PencilIcon className="size-[14px]" aria-hidden />
        </button>

        <button
          type="button"
          aria-label={`Excluir ${goal.name}`}
          title="Excluir"
          onClick={onDelete}
          className="icon-btn danger"
        >
          <Trash2Icon className="size-[14px]" aria-hidden />
        </button>
      </span>
    </li>
  );
}
