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
      <span className="text-[11px] font-semibold text-gray-500">{label}</span>
      <span
        className={`tnum text-[14px] font-extrabold ${
          muted ? "text-gray-400" : ""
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
      <section className="card flex flex-col gap-4 p-5">
        <div className="flex items-center gap-3">
          <GoalIconTile icon={goal.icon} color={goal.color} size={44} />
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate text-[17px] font-extrabold">
              {goal.name}
            </span>
            <span className="truncate text-[12px] text-gray-400">
              {goal.description || "Sem descrição"}
            </span>
          </div>
        </div>

        <div className="flex items-end justify-between gap-3">
          <span className="font-geist tnum text-[30px] leading-none font-light">
            {formatBRL(derived.current)}{" "}
            <span className="text-[13px] font-semibold text-gray-400">
              de {formatBRL(derived.target)}
            </span>
          </span>
          <span
            className="tnum text-[15px] font-extrabold"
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

        <div className="flex flex-col gap-2.5 border-t border-white/[0.07] pt-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] font-semibold text-gray-500">
              Ritmo necessário
            </span>
            <div className="mini-seg">
              {(["mês", "semana"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={unit === option}
                  onClick={() => setUnit(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <span className="font-geist tnum text-[26px] leading-none font-light">
            {required ? formatBRL(Number(required)) : "—"}
          </span>
          <span className="text-[12px] text-gray-500">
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
