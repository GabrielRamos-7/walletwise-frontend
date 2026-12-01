"use client";

import { Pie, PieChart } from "recharts";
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
import type { CategorySum } from "@/lib/api/dashboard";
import {
  anchorMonth,
  shiftScope,
  type DashboardFilter,
} from "@/lib/dashboard-filters";
import { formatBRL, formatMonthLabel } from "@/lib/format";
import { isCurrentMonth } from "@/lib/transaction-filters";
import { categoryLabels, TRANSACTION_CATEGORIES } from "@/lib/labels";
import { CATEGORY_COLORS } from "@/lib/category-colors";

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
    <section className="card flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-geist text-[17px] font-semibold tracking-[-0.01em]">
          Gastos por categoria
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          {isPending && <FetchingBadge />}

          <MonthRangePicker
            scope={filter.category}
            label={rangeLabel}
            onChange={(category) => update({ category })}
          />
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Mês anterior"
              onClick={() => update({ category: shiftScope(filter.category, -1) })}
              className="icon-btn !h-6 !w-6"
            >
              <ChevronLeft size={14} aria-hidden />
            </button>
            <span className="min-w-[76px] text-center text-[12px] font-extrabold whitespace-nowrap text-gray-200">
              {formatMonthLabel(anchor).replace(" de", "")}
            </span>
            <button
              type="button"
              aria-label="Próximo mês"
              disabled={atCurrentMonth}
              onClick={() => update({ category: shiftScope(filter.category, 1) })}
              className="icon-btn !h-6 !w-6 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronRight size={14} aria-hidden />
            </button>
          </div>
        </div>
      </div>

      <p className="text-[12px] text-gray-400">
        {formatMonthLabel(anchor)} · {formatBRL(total)} em saídas
      </p>

      {slices.length === 0 ? (
        <p className="px-1.5 py-7 text-center text-[13px] text-gray-500">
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
                        <span className="text-gray-500">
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
                className="grid grid-cols-[12px_1fr_auto] items-center gap-2 border-b border-white/[0.06] py-[7px] last:border-b-0"
              >
                <span
                  aria-hidden
                  className="size-2 rounded-full"
                  style={{ background: slice.fill }}
                />
                <span className="truncate text-[13px] font-semibold text-gray-300">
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
