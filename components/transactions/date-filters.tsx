"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RangeCalendar } from "./calendar";
import { FetchingBadge } from "@/components/fetching-badge";
import { formatDayMonth, formatMonthLabel } from "@/lib/format";
import {
  applyDateFilter,
  currentMonth,
  isCurrentMonth,
  shiftMonth,
  SLIDER_MAX,
  type DateFilter,
} from "@/lib/transaction-filters";

/**
 * The three date controls. They live in one component because they are one
 * filter: selecting any of them resets the other two to their initial values
 * (tasks/task1.md), which only reads coherently in a single place.
 */
export function DateFilters({ filter }: { filter: DateFilter }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [calOpen, setCalOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!calOpen) return;
    function onDocumentClick(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setCalOpen(false);
    }
    document.addEventListener("click", onDocumentClick, true);
    return () => document.removeEventListener("click", onDocumentClick, true);
  }, [calOpen]);

  function commit(next: DateFilter) {
    const params = applyDateFilter(
      new URLSearchParams(searchParams.toString()),
      next,
    );
    const query = params.toString();

    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    });
  }

  const rangeActive = filter.mode === "range";
  // In range mode the other two controls are inert *and* showing their reset
  // values, so the month reads as the current month rather than a stale pick.
  const month = rangeActive ? currentMonth() : filter.month;
  const sliderValue = filter.mode === "slider" ? filter.monthsBack - 1 : 0;
  const monthsLabel = sliderValue + 1;
  const atCurrentMonth = isCurrentMonth(month);

  const disabledControls = rangeActive
    ? "pointer-events-none opacity-40"
    : "opacity-100";

  return (
    <div className="flex flex-wrap items-center gap-[10px]">
      <div
        className={`inline-flex items-center gap-1 rounded-[14px] border border-white/10 bg-white/[0.04] p-1 ${disabledControls}`}
      >
        <button
          type="button"
          aria-label="Mês anterior"
          onClick={() => commit({ mode: "month", month: shiftMonth(month, -1) })}
          className="icon-btn !h-8 !w-8"
        >
          <ChevronLeft size={16} aria-hidden />
        </button>
        <div className="font-geist min-w-[150px] text-center text-[14px] font-bold">
          {formatMonthLabel(month)}
        </div>
        <button
          type="button"
          aria-label="Mês seguinte"
          disabled={atCurrentMonth}
          onClick={() => commit({ mode: "month", month: shiftMonth(month, 1) })}
          className="icon-btn !h-8 !w-8 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronRight size={16} aria-hidden />
        </button>
      </div>

      <div
        className={`flex w-[220px] flex-col gap-1.5 rounded-[14px] border border-white/10 bg-white/[0.04] px-[14px] py-2 ${disabledControls}`}
      >
        <label
          htmlFor="months-back"
          className="text-[11px] font-bold text-gray-400"
        >
          Ver últimos {monthsLabel} {monthsLabel === 1 ? "mês" : "meses"}
        </label>
        <input
          id="months-back"
          type="range"
          min={0}
          max={SLIDER_MAX}
          step={1}
          value={sliderValue}
          onChange={(event) => {
            const value = Number(event.target.value);
            commit(
              value === 0
                ? { mode: "month", month: currentMonth() }
                : {
                    mode: "slider",
                    month: currentMonth(),
                    monthsBack: value + 1,
                  },
            );
          }}
          className="cb-range"
        />
      </div>

      <div className="relative" ref={containerRef}>
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={calOpen}
          onClick={() => setCalOpen((open) => !open)}
          className={`flex h-[46px] items-center gap-[9px] rounded-[14px] border bg-white/[0.04] px-[14px] text-[13px] font-bold transition-colors hover:border-white/30 ${
            rangeActive
              ? "border-[var(--acc)] text-white"
              : "border-white/10 text-gray-300"
          }`}
        >
          <Calendar size={15} aria-hidden className="cb-acc" />
          <span className="whitespace-nowrap">
            {rangeActive
              ? `${formatDayMonth(filter.from)} – ${formatDayMonth(filter.to)}`
              : "Selecionar datas"}
          </span>
        </button>

        {calOpen && (
          <RangeCalendar
            start={rangeActive ? filter.from : null}
            end={rangeActive ? filter.to : null}
            onApply={(from, to) => {
              setCalOpen(false);
              commit({ mode: "range", from, to });
            }}
            onClear={() => {
              setCalOpen(false);
              commit({ mode: "month", month: currentMonth() });
            }}
          />
        )}
      </div>

      {isPending && <FetchingBadge />}
    </div>
  );
}
