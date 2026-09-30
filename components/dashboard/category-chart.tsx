"use client";

import { Pie, PieChart } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { MonthRangePicker, shortMonth } from "./month-range-picker";
import { useDashboardFilter } from "./use-dashboard-filter";
import { FetchingBadge } from "@/components/fetching-badge";
import type { CategorySum } from "@/lib/api/dashboard";
import {
  anchorMonth,
  shiftScope,
  type DashboardFilter,
} from "@/lib/dashboard-filters";
import { formatBRL, formatMonthLabel } from "@/lib/format";
import { isCurrentMonth } from "@/lib/transaction-filters";
import {
  categoryLabels,
  TRANSACTION_CATEGORIES,
  type TransactionCategory,
} from "@/lib/labels";

/** How many `--chart-N` slots globals.css actually defines. */
const RAMP_SIZE = 9;

/**
 * One series colour per category, so an arc and its list row always agree.
 *
 * The wrap matters: a category whose index runs past the ramp would otherwise
 * resolve to an undefined `var(--chart-N)`, which paints the arc black rather
 * than failing loudly. Adding a tenth category should repeat a colour, not
 * produce a black slice.
 */
const CATEGORY_COLORS = Object.fromEntries(
  TRANSACTION_CATEGORIES.map((category, index) => [
    category,
    `var(--chart-${(index % RAMP_SIZE) + 1})`,
  ]),
) as Record<TransactionCategory, string>;

const chartConfig = {
  amount: { label: "Gasto" },
  ...Object.fromEntries(
    TRANSACTION_CATEGORIES.map((category) => [
      category,
      { label: categoryLabels[category], color: CATEGORY_COLORS[category] },
    ]),
  ),
} satisfies ChartConfig;

export function CategoryChart({
  categories,
  filter,
}: {
  categories: CategorySum[];
  filter: DashboardFilter;
}) {
  const { update, isPending } = useDashboardFilter(filter);
  const anchor = anchorMonth(filter.category);
  const atCurrentMonth = isCurrentMonth(anchor);

  const slices = categories
    .map((row) => ({
      category: row.category,
      label: categoryLabels[row.category],
      amount: Number(row._sum.amount ?? 0),
      fill: CATEGORY_COLORS[row.category],
    }))
    .filter((slice) => slice.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const total = slices.reduce((sum, slice) => sum + slice.amount, 0);

  const rangeLabel =
    filter.category.mode === "range"
      ? `${shortMonth(filter.category.from)} – ${shortMonth(filter.category.to)} ${anchor.slice(0, 4)}`
      : `${shortMonth(anchor)} ${anchor.slice(0, 4)}`;

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-ww-border bg-ww-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[17px] font-extrabold tracking-[-0.01em]">
          Gastos por categoria
        </h2>

        <div className="flex items-center gap-2">
          {isPending && <FetchingBadge />}

          <MonthRangePicker
            scope={filter.category}
            label={rangeLabel}
            width={208}
            onChange={(category) => update({ category })}
          />
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Mês anterior"
              onClick={() => update({ category: shiftScope(filter.category, -1) })}
              className="flex size-6 cursor-pointer items-center justify-center rounded-md text-[13px] text-ww-muted hover:bg-ww-subtle hover:text-ww-text"
            >
              ‹
            </button>
            <span className="min-w-[76px] text-center text-[12px] font-extrabold text-ww-text-2">
              {formatMonthLabel(anchor)}
            </span>
            <button
              type="button"
              aria-label="Próximo mês"
              disabled={atCurrentMonth}
              onClick={() => update({ category: shiftScope(filter.category, 1) })}
              className={
                atCurrentMonth
                  ? "flex size-6 cursor-not-allowed items-center justify-center rounded-md text-[13px] text-ww-disabled"
                  : "flex size-6 cursor-pointer items-center justify-center rounded-md text-[13px] text-ww-muted hover:bg-ww-subtle hover:text-ww-text"
              }
            >
              ›
            </button>
          </div>
        </div>
      </div>

      <p className="text-[12px] text-ww-muted">
        {formatMonthLabel(anchor)} · {formatBRL(total)} em saídas
      </p>

      {slices.length === 0 ? (
        <p className="px-1.5 py-7 text-center text-[13px] text-ww-muted">
          Nenhuma saída neste período.
        </p>
      ) : (
        <>
          <ChartContainer
            config={chartConfig}
            className="mx-auto aspect-square max-h-[200px] w-full max-w-[184px]"
          >
            <PieChart>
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
              <Pie
                data={slices}
                dataKey="amount"
                nameKey="label"
                innerRadius={60}
                strokeWidth={0}
                isAnimationActive
                animationDuration={420}
              />
            </PieChart>
          </ChartContainer>

          <ul className="flex flex-col">
            {slices.map((slice) => (
              <li
                key={slice.category}
                className="grid grid-cols-[12px_1fr_auto] items-center gap-2 border-b border-ww-border-soft py-[7px] last:border-b-0"
              >
                <span
                  aria-hidden
                  className="size-2 rounded-full"
                  style={{ background: slice.fill }}
                />
                <span className="truncate text-[13px] font-semibold text-ww-text-2">
                  {slice.label}
                </span>
                <span className="text-[13px] font-bold tabular-nums">
                  {formatBRL(slice.amount)}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
