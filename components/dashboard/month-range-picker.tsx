"use client";

import { useState } from "react";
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

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-[13px]" aria-hidden>
      <rect
        x="3"
        y="5"
        width="18"
        height="16"
        rx="2.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M3 10h18M8 3v4M16 3v4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * The month-range popover shared by both charts: a 4×3 grid of one year, where
 * two clicks set the ends of the range. The first click parks a pending start
 * and the hint switches to "De <mês> até…" so it is obvious a second is wanted.
 */
export function MonthRangePicker({
  scope,
  label,
  width = 216,
  onChange,
}: {
  scope: ChartScope;
  label: string;
  width?: number;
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
        className="flex cursor-pointer items-center gap-2 rounded-[10px] border border-ww-border bg-ww-subtle px-2.5 py-1.5 text-[12px] font-bold text-ww-text-2 hover:border-ww-border-hover hover:text-ww-text"
      >
        <CalendarIcon />
        {label}
      </button>

      {open && (
        <>
          {/* Click-outside catcher; the popover itself sits above it. */}
          <div className="fixed inset-0 z-30" onClick={close} />
          <div
            role="dialog"
            aria-label="Escolher intervalo de meses"
            style={{ width, boxShadow: "0 14px 32px var(--ww-shadow)" }}
            className="absolute top-[calc(100%+6px)] right-0 z-40 flex flex-col gap-2.5 rounded-[12px] border border-ww-border-hover bg-ww-card p-3"
          >
            <div className="flex items-center justify-between">
              <button
                type="button"
                aria-label="Ano anterior"
                onClick={() => setYear((value) => value - 1)}
                className="flex size-6 cursor-pointer items-center justify-center rounded-md text-[13px] text-ww-muted hover:bg-ww-subtle hover:text-ww-text"
              >
                ‹
              </button>
              <span className="text-[12px] font-extrabold text-ww-text">
                {year}
              </span>
              <button
                type="button"
                aria-label="Próximo ano"
                onClick={() => setYear((value) => value + 1)}
                className="flex size-6 cursor-pointer items-center justify-center rounded-md text-[13px] text-ww-muted hover:bg-ww-subtle hover:text-ww-text"
              >
                ›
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
                    className={`rounded-[8px] py-1.5 text-[11px] font-bold capitalize ${
                      isEnd
                        ? "bg-ww-accent text-ww-on-accent"
                        : inside
                          ? "bg-ww-subtle text-ww-text-2"
                          : future
                            ? "cursor-not-allowed text-ww-disabled"
                            : "cursor-pointer text-ww-muted hover:bg-ww-subtle hover:text-ww-text"
                    }`}
                  >
                    {shortMonth(month)}
                  </button>
                );
              })}
            </div>

            <p className="text-[11px] text-ww-muted-2">
              {pendingStart
                ? `De ${shortMonth(pendingStart)} até…`
                : "Escolha o mês inicial"}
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
