"use client";

import { useState } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { currentMonth } from "@/lib/transaction-filters";
import type { ChartScope } from "@/lib/dashboard-filters";

/** "set", "dez" — the 3-letter form the design uses in controls. */
export function shortMonth(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(year, monthNumber - 1, 1)
    .toLocaleDateString("pt-BR", { month: "short" })
    .replace(".", "")
    .slice(0, 3);
}

const MONTH_CELLS = Array.from({ length: 12 }, (_, index) => index);

/**
 * The month-range popover shared by both charts: a 4×3 grid of one year, where
 * two clicks set the ends of the range. The first click parks a pending start
 * and the hint switches to "De <mês> até…" so it is obvious a second is wanted.
 */
export function MonthRangePicker({
  scope,
  label,
  onChange,
}: {
  scope: ChartScope;
  label: string;
  onChange: (scope: ChartScope) => void;
}) {
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(() => Number(anchorYear(scope)));
  const [pendingStart, setPendingStart] = useState<string | null>(null);

  const today = currentMonth();
  const rangeFrom = scope.mode === "range" ? scope.from : null;
  const rangeTo = scope.mode === "range" ? scope.to : null;

  function pick(month: string) {
    if (!pendingStart) {
      setPendingStart(month);
      return;
    }

    // Either order is allowed; the earlier click becomes the start.
    const [from, to] =
      pendingStart <= month ? [pendingStart, month] : [month, pendingStart];

    setPendingStart(null);
    setOpen(false);
    onChange({ mode: "range", from, to });
  }

  function close() {
    setOpen(false);
    setPendingStart(null);
  }

  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
        className="flex items-center gap-2 whitespace-nowrap rounded-[10px] border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-bold text-gray-300 transition-colors hover:border-white/25 hover:text-white"
      >
        <Calendar size={13} aria-hidden />
        {label}
      </button>

      {open && (
        <>
          {/* Click-outside catcher; the popover itself sits above it. */}
          <div className="fixed inset-0 z-30" onClick={close} />
          <div
            role="dialog"
            aria-label="Escolher intervalo de meses"
            className="pop"
          >
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                aria-label="Ano anterior"
                onClick={() => setYear((value) => value - 1)}
                className="icon-btn"
              >
                <ChevronLeft size={15} aria-hidden />
              </button>
              <span className="font-geist text-sm font-semibold">{year}</span>
              <button
                type="button"
                aria-label="Próximo ano"
                onClick={() => setYear((value) => value + 1)}
                className="icon-btn"
              >
                <ChevronRight size={15} aria-hidden />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-1">
              {MONTH_CELLS.map((index) => {
                const month = `${year}-${String(index + 1).padStart(2, "0")}`;
                const future = month > today;
                const isEnd =
                  month === pendingStart ||
                  (!pendingStart && (month === rangeFrom || month === rangeTo));
                const inside =
                  !pendingStart &&
                  rangeFrom !== null &&
                  rangeTo !== null &&
                  month > rangeFrom &&
                  month < rangeTo;

                return (
                  <button
                    key={month}
                    type="button"
                    disabled={future}
                    onClick={() => pick(month)}
                    className={`m capitalize ${isEnd ? "end" : inside ? "in" : ""}`}
                  >
                    {shortMonth(month)}
                  </button>
                );
              })}
            </div>

            <p className="mt-3 text-center text-[11px] text-gray-500">
              {pendingStart
                ? `De ${shortMonth(pendingStart)} até…`
                : "Clique em dois meses"}
            </p>
          </div>
        </>
      )}
    </div>
  );
}

function anchorYear(scope: ChartScope) {
  return (scope.mode === "range" ? scope.to : scope.month).slice(0, 4);
}
