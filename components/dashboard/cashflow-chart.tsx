"use client";

import { useMemo } from "react";
import { CartesianGrid, Line, LineChart, XAxis } from "recharts";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { MonthRangePicker, shortMonth } from "./month-range-picker";
import { useDashboardFilter } from "./use-dashboard-filter";
import { FetchingBadge } from "@/components/fetching-badge";
import type { ChartBucket } from "@/lib/api/dashboard";
import {
  anchorMonth,
  daysInMonth,
  lineMonths,
  shiftScope,
  type DashboardFilter,
} from "@/lib/dashboard-filters";
import { formatBRL, formatMonthLabel } from "@/lib/format";
import { isCurrentMonth } from "@/lib/transaction-filters";

const chartConfig = {
  income: { label: "Ganhos", color: "#34d399" },
  expenses: { label: "Despesas", color: "#f43f5e" },
  total: { label: "Resultado", color: "#9ca3af" },
} satisfies ChartConfig;

type Point = {
  key: string;
  label: string;
  income: number;
  expenses: number;
  total: number;
};

/**
 * The API returns only buckets that had transactions, so an empty month or day
 * would simply be missing and the axis would lie about the period. Every slot in
 * the window is laid out first and the returned rows are dropped into it.
 */
function buildPoints(
  buckets: ChartBucket[],
  filter: DashboardFilter,
): Point[] {
  const byKey = new Map(
    buckets.map((bucket) => [bucket.month.slice(0, 10), bucket]),
  );

  const slots =
    filter.granularity === "DAILY"
      ? daysInMonth(anchorMonth(filter.line)).map((iso) => ({
          key: iso,
          // "2026-09-04" -> "4"
          label: String(Number(iso.slice(8, 10))),
        }))
      : lineMonths(filter.line).map((month) => ({
          key: `${month}-01`,
          label: shortMonth(month),
        }));

  return slots.map((slot) => {
    const bucket = byKey.get(slot.key);
    return {
      key: slot.key,
      label: slot.label,
      income: Number(bucket?.income ?? 0),
      expenses: Number(bucket?.expenses ?? 0),
      total: Number(bucket?.total ?? 0),
    };
  });
}

function LegendSwatch({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span
        aria-hidden
        className="h-[5px] w-3.5 rounded-[1px]"
        style={{ background: color }}
      />
      <span className="text-[11px] font-bold text-gray-500">{label}</span>
    </span>
  );
}

export function CashflowChart({
  buckets,
  filter,
}: {
  buckets: ChartBucket[];
  filter: DashboardFilter;
}) {
  const { update, isPending } = useDashboardFilter(filter);

  // recharts restarts the animation whenever the `data` reference changes, so
  // rebuilding this on every render would interrupt an in-flight tween — the
  // pending badge toggling alone would do it. Only new data should retrigger.
  const points = useMemo(() => buildPoints(buckets, filter), [buckets, filter]);
  const anchor = anchorMonth(filter.line);
  const atCurrentMonth = isCurrentMonth(anchor);

  const months = lineMonths(filter.line);
  const rangeLabel =
    filter.granularity === "DAILY"
      ? `${shortMonth(anchor)} ${anchor.slice(0, 4)}`
      : `${shortMonth(months[0])} – ${shortMonth(anchor)} ${anchor.slice(0, 4)}`;

  // Daily mode crowds the axis; the design thins it to roughly every fourth day.
  const tickInterval = filter.granularity === "DAILY" ? 3 : 0;

  return (
    <section className="card flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-geist text-[17px] font-semibold tracking-[-0.01em]">
          Ganhos e Despesas
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          {isPending && <FetchingBadge />}

          <MonthRangePicker
            scope={filter.line}
            label={rangeLabel}
            onChange={(line) => update({ line })}
          />

          <div className="seg">
            {(
              [
                ["MONTHLY", "Mensal"],
                ["DAILY", "Diário"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter.granularity === value}
                onClick={() => update({ granularity: value })}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Período anterior"
              onClick={() => update({ line: shiftScope(filter.line, -1) })}
              className="icon-btn !h-6 !w-6"
            >
              <ChevronLeft size={14} aria-hidden />
            </button>
            <span className="min-w-[76px] text-center text-[12px] font-extrabold whitespace-nowrap text-gray-200">
              {formatMonthLabel(anchor).replace(" de", "")}
            </span>
            <button
              type="button"
              aria-label="Próximo período"
              disabled={atCurrentMonth}
              onClick={() => update({ line: shiftScope(filter.line, 1) })}
              className="icon-btn !h-6 !w-6 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronRight size={14} aria-hidden />
            </button>
          </div>
        </div>
      </div>

      <div className="flex gap-3.5">
        <LegendSwatch color="#34d399" label="Ganhos" />
        <LegendSwatch color="#f43f5e" label="Despesas" />
        <LegendSwatch color="#9ca3af" label="Resultado" />
      </div>

      {/* Deliberately unkeyed. recharts tweens each line from its previous
          points to the new ones, but it holds those in a ref — remounting the
          chart wipes it and falls back to drawing the line in from zero. Kept
          mounted, a range or granularity change animates old shape -> new. */}
      <ChartContainer config={chartConfig} className="min-h-[210px] w-full flex-1 !aspect-auto">
        <LineChart accessibilityLayer data={points} margin={{ left: 12, right: 12 }}>
          <CartesianGrid vertical={false} stroke="rgba(255,255,255,.07)" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            interval={tickInterval}
            tick={{ fill: "#6b7280", fontSize: 11, fontWeight: 700 }}
          />
          <ChartTooltip
            cursor={{ stroke: "rgba(255,255,255,.28)", strokeDasharray: "3 4" }}
            content={
              <ChartTooltipContent
                formatter={(value, name) => (
                  <span className="flex w-full justify-between gap-4">
                    <span className="text-gray-500">
                      {chartConfig[name as keyof typeof chartConfig]?.label}
                    </span>
                    <span className="font-bold tabular-nums">
                      {formatBRL(Number(value))}
                    </span>
                  </span>
                )}
              />
            }
          />
          <Line
            dataKey="income"
            type="monotone"
            stroke="var(--color-income)"
            strokeWidth={2}
            dot={false}
            isAnimationActive
            animationDuration={420}
          />
          <Line
            dataKey="expenses"
            type="monotone"
            stroke="var(--color-expenses)"
            strokeWidth={2}
            dot={false}
            isAnimationActive
            animationDuration={420}
          />
          <Line
            dataKey="total"
            type="monotone"
            stroke="var(--color-total)"
            strokeWidth={1.6}
            strokeDasharray="5 5"
            dot={false}
            isAnimationActive
            animationDuration={420}
          />
        </LineChart>
      </ChartContainer>
    </section>
  );
}
