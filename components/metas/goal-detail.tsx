"use client";

import { useState } from "react";
import { ContributionLedger } from "./contribution-ledger";
import { GoalIconTile, goalColorVar } from "./goal-icon";
import { GoalProgress } from "./goal-progress";
import type { Account } from "@/lib/api/accounts";
import type { GoalDetail as GoalDetailData } from "@/lib/goals";
import { formatBRL, formatMonthLabel } from "@/lib/format";
import { deriveGoal } from "@/lib/goal-status";

type Unit = "mês" | "semana";

function Metric({
  label,
  value,
  muted,
}: {
  label: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[11px] font-semibold text-ww-muted-2">{label}</span>
      <span
        className={`text-[14px] font-extrabold tabular-nums ${
          muted ? "text-ww-muted" : "text-ww-text"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

export function GoalDetail({
  goal,
  accounts,
}: {
  goal: GoalDetailData;
  accounts: Account[];
}) {
  const [unit, setUnit] = useState<Unit>("mês");
  const derived = deriveGoal(goal);
  const color = goalColorVar(goal.color);

  const deadlineLabel = goal.deadline
    ? formatMonthLabel(goal.deadline.slice(0, 7))
    : "Sem prazo";

  // Falls back to the planned pace once there is nothing outstanding, or when
  // the goal has no deadline to require anything by.
  const required =
    unit === "mês"
      ? (goal.requiredMonthlyContribution ?? goal.plannedMonthlyContribution)
      : goal.requiredWeeklyContribution;

  return (
    <>
      <section className="flex flex-col gap-4 rounded-2xl border border-ww-border bg-ww-card p-5">
        <div className="flex items-center gap-3">
          <GoalIconTile icon={goal.icon} color={goal.color} size={40} />
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate text-[16px] font-extrabold">
              {goal.name}
            </span>
            <span className="truncate text-[12px] text-ww-muted">
              {goal.description || "Sem descrição"}
            </span>
          </div>
        </div>

        <div className="flex items-end justify-between gap-3">
          <span className="text-[28px] leading-none font-extrabold tabular-nums">
            {formatBRL(derived.current)}{" "}
            <span className="text-[13px] font-semibold text-ww-muted">
              de {formatBRL(derived.target)}
            </span>
          </span>
          <span
            className="text-[15px] font-extrabold tabular-nums"
            style={{ color }}
          >
            {Math.round(goal.completionPercentage)}%
          </span>
        </div>

        <GoalProgress
          progressPct={derived.progressPct}
          expectedPct={derived.expectedPct}
          color={goal.color}
          height={12}
        />

        <div className="grid grid-cols-2 gap-x-4 gap-y-3.5">
          <Metric label="Faltam" value={formatBRL(Number(goal.remainingAmount))} />
          <Metric
            label="Prazo"
            value={deadlineLabel}
            muted={goal.deadline === null}
          />
          <Metric
            label="Posição planejada hoje"
            value={
              goal.expectedContributionToDate === null
                ? "livre"
                : formatBRL(Number(goal.expectedContributionToDate))
            }
            muted={goal.expectedContributionToDate === null}
          />
          <Metric
            label="Diferença"
            value={
              derived.expectedPct === null
                ? "—"
                : `${derived.drift >= 0 ? "+" : "−"} ${formatBRL(Math.abs(derived.drift))}`
            }
            muted={derived.expectedPct === null}
          />
        </div>

        <div className="flex flex-col gap-2.5 border-t border-ww-border-soft pt-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] font-semibold text-ww-muted-2">
              Ritmo necessário
            </span>
            <div className="flex gap-0.5 rounded-[9px] border border-ww-border bg-ww-subtle p-0.5">
              {(["mês", "semana"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={unit === option}
                  onClick={() => setUnit(option)}
                  className={`cursor-pointer rounded-[7px] px-2.5 py-1 text-[11px] font-bold ${
                    unit === option
                      ? "bg-ww-accent text-ww-on-accent"
                      : "bg-transparent text-ww-muted hover:text-ww-text"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <span className="text-[24px] leading-none font-extrabold text-ww-text tabular-nums">
            {required ? formatBRL(Number(required)) : "—"}
          </span>
          <span className="text-[12px] text-ww-muted-2">
            {goal.deadline
              ? `por ${unit} até ${deadlineLabel.toLowerCase()}`
              : `por ${unit} no seu ritmo atual`}
          </span>
        </div>
      </section>

      <ContributionLedger goal={goal} accounts={accounts} />
    </>
  );
}
