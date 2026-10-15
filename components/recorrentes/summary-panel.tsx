"use client";

import { useState } from "react";
import { Cell, Pie, PieChart } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { CATEGORY_COLORS } from "@/lib/category-colors";
import { formatBRL, formatSigned } from "@/lib/format";
import { categoryLabels, TRANSACTION_CATEGORIES } from "@/lib/labels";
import type { RecurrencesResponse } from "@/lib/recurrences";

type Slice = { key: string; label: string; value: number; fill: string };

const chartConfig = {
  value: { label: "Valor" },
  expenses: { label: "Despesas", color: "var(--ww-neg)" },
  balance: { label: "Saldo", color: "var(--ww-accent)" },
  ...Object.fromEntries(
    TRANSACTION_CATEGORIES.map((category) => [
      category,
      { label: categoryLabels[category], color: CATEGORY_COLORS[category] },
    ]),
  ),
} satisfies ChartConfig;

/** Shown when every rule is paused: a quiet ring rather than an empty box. */
const EMPTY_RING: Slice[] = [
  { key: "empty", label: "", value: 1, fill: "var(--ww-subtle)" },
];

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[12px] font-bold tracking-[0.08em] text-ww-muted uppercase">
        {label}
      </span>
      {/* Plain text colour on purpose: the label carries the meaning. */}
      <span className="text-[28px] font-extrabold tracking-[-0.025em] text-ww-text tabular-nums max-[767px]:text-[22px]">
        {value}
      </span>
    </div>
  );
}

/**
 * The month at a glance. The outer ring sets expenses against the balance left
 * over (both as a share of the larger of earnings and expenses); the inner pie
 * breaks the expenses down by category. Hovering a slice or a legend row dims
 * everything else.
 */
export function SummaryPanel({ data }: { data: RecurrencesResponse }) {
  const [hovered, setHovered] = useState<string | null>(null);

  const earnings = Number(data.summary.earnings);
  const expenses = Number(data.summary.expenses);

  const ring: Slice[] = [
    { key: "expenses", label: "Despesas", value: expenses, fill: "var(--ww-neg)" },
    {
      key: "balance",
      label: "Saldo",
      value: Math.max(0, earnings - expenses),
      fill: "var(--ww-accent)",
    },
  ].filter((slice) => slice.value > 0);

  const slices: Slice[] = data.categories.map((row) => ({
    key: row.category,
    label: categoryLabels[row.category],
    value: Number(row.amount),
    fill: CATEGORY_COLORS[row.category],
  }));

  const isEmpty = ring.length === 0;

  const opacity = (key: string) => (hovered && hovered !== key ? 0.3 : 1);

  const cells = (data: Slice[]) =>
    data.map((slice) => (
      <Cell
        key={slice.key}
        fill={slice.fill}
        fillOpacity={opacity(slice.key)}
        style={{ transition: "fill-opacity 160ms" }}
      />
    ));

  const hoverHandlers = (data: Slice[]) => ({
    onMouseEnter: (_: unknown, index: number) =>
      setHovered(data[index]?.key ?? null),
    onMouseLeave: () => setHovered(null),
  });

  return (
    <section className="flex flex-wrap items-center gap-9 rounded-2xl border border-ww-border bg-ww-card px-7 py-6 max-[767px]:px-5">
      <ChartContainer
        config={chartConfig}
        className="aspect-square size-[190px] shrink-0"
      >
        <PieChart>
          {!isEmpty && (
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  hideLabel
                  nameKey="label"
                  formatter={(value, _name, item) => (
                    <span className="flex w-full justify-between gap-4">
                      <span className="text-ww-muted-2">
                        {item?.payload?.label}
                      </span>
                      <span className="font-bold tabular-nums">
                        {formatBRL(Number(value))}
                      </span>
                    </span>
                  )}
                />
              }
            />
          )}
          {slices.length > 0 && (
            <Pie
              data={slices}
              dataKey="value"
              nameKey="label"
              outerRadius="72%"
              stroke="var(--ww-card)"
              strokeWidth={2}
              isAnimationActive
              animationDuration={420}
              {...hoverHandlers(slices)}
            >
              {cells(slices)}
            </Pie>
          )}
          <Pie
            data={isEmpty ? EMPTY_RING : ring}
            dataKey="value"
            nameKey="label"
            innerRadius="82%"
            outerRadius="98%"
            stroke="var(--ww-card)"
            strokeWidth={2}
            isAnimationActive
            animationDuration={420}
            {...(isEmpty ? {} : hoverHandlers(ring))}
          >
            {cells(isEmpty ? EMPTY_RING : ring)}
          </Pie>
        </PieChart>
      </ChartContainer>

      <div className="grid flex-[1_1_320px] grid-cols-2 gap-x-7 gap-y-[22px]">
        <Stat label="Despesas" value={formatBRL(expenses)} />
        <Stat label="Ganhos" value={formatBRL(earnings)} />
        <Stat label="Resultado" value={formatSigned(earnings - expenses)} />
        <Stat
          label="A pagar"
          value={formatBRL(Number(data.summary.upcomingExpenses))}
        />
      </div>

      <ul className="flex flex-[0_1_220px] flex-col gap-2 max-[767px]:flex-auto">
        {slices.length === 0 ? (
          <li className="text-[13px] text-ww-muted">
            Nenhuma despesa recorrente neste mês.
          </li>
        ) : (
          slices.map((slice) => (
            <li
              key={slice.key}
              onMouseEnter={() => setHovered(slice.key)}
              onMouseLeave={() => setHovered(null)}
              className="grid cursor-default grid-cols-[10px_1fr_auto] items-center gap-2.5 transition-opacity duration-150"
              style={{ opacity: opacity(slice.key) }}
            >
              <span
                aria-hidden
                className="size-2.5 rounded-full"
                style={{ background: slice.fill }}
              />
              <span className="truncate text-[13px] text-ww-text-2">
                {slice.label}
              </span>
              <span className="text-[12px] text-ww-muted-2 tabular-nums">
                {Math.round((slice.value / expenses) * 100)}%
              </span>
            </li>
          ))
        )}
      </ul>
    </section>
  );
}
