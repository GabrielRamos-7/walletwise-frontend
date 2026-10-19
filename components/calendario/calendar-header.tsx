"use client";

import { useState } from "react";
import { CalendarDaysIcon } from "lucide-react";
import { FetchingBadge } from "@/components/fetching-badge";
import { monthTitle, shiftMonth } from "@/lib/calendar";
import { toMonthKey } from "@/lib/format";

const MONTHS = Array.from({ length: 12 }, (_, index) =>
  new Date(2000, index, 1)
    .toLocaleDateString("pt-BR", { month: "short" })
    .replace(".", ""),
);

const STEP =
  "flex h-8 cursor-pointer items-center justify-center rounded-[9px] text-[13px] font-bold text-ww-text-2 hover:bg-ww-subtle hover:text-ww-text";

/** "{Mês} {ano}", the ‹ Hoje › stepper and the "Mês e ano" jump picker. */
export function CalendarHeader({
  month,
  pending,
  pickerOpen,
  onPickerOpenChange,
  onNavigate,
}: {
  month: string;
  pending: boolean;
  pickerOpen: boolean;
  onPickerOpenChange: (open: boolean) => void;
  onNavigate: (month: string) => void;
}) {
  const currentMonth = toMonthKey(new Date());
  const [pickerYear, setPickerYear] = useState(Number(month.slice(0, 4)));

  function togglePicker() {
    // Every time it opens, it opens on the month being viewed.
    if (!pickerOpen) setPickerYear(Number(month.slice(0, 4)));
    onPickerOpenChange(!pickerOpen);
  }

  return (
    <div className="flex flex-wrap items-center gap-3.5">
      <h1 className="text-[32px] font-extrabold tracking-[-0.025em]">
        {monthTitle(month)}
      </h1>

      <div className="flex items-center gap-1 rounded-[12px] border border-ww-border bg-ww-card p-1">
        <button
          type="button"
          aria-label="Mês anterior"
          onClick={() => onNavigate(shiftMonth(month, -1))}
          className={`${STEP} w-8`}
        >
          ‹
        </button>
        <button
          type="button"
          onClick={() => onNavigate(currentMonth)}
          className={`${STEP} px-3`}
        >
          Hoje
        </button>
        <button
          type="button"
          aria-label="Próximo mês"
          onClick={() => onNavigate(shiftMonth(month, 1))}
          className={`${STEP} w-8`}
        >
          ›
        </button>
      </div>

      <div data-keep className="relative">
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={pickerOpen}
          onClick={togglePicker}
          className={`flex h-[42px] cursor-pointer items-center gap-2 rounded-[12px] border bg-ww-card px-3.5 text-[13px] font-bold text-ww-text ${
            pickerOpen
              ? "border-ww-accent"
              : "border-ww-border hover:border-ww-border-hover"
          }`}
        >
          <CalendarDaysIcon className="size-4 text-ww-accent-ink" />
          Mês e ano
        </button>

        {pickerOpen && (
          <div
            role="dialog"
            aria-label="Escolher mês e ano"
            className="absolute top-[calc(100%+6px)] left-0 z-30 flex w-[260px] animate-ww-rise flex-col gap-3 rounded-[14px] border border-ww-border bg-ww-card p-3.5"
            style={{ boxShadow: "0 18px 40px var(--ww-shadow)" }}
          >
            <div className="flex items-center justify-between">
              <button
                type="button"
                aria-label="Ano anterior"
                onClick={() => setPickerYear((year) => year - 1)}
                className="size-7 cursor-pointer rounded-lg text-[14px] font-bold text-ww-text-2 hover:bg-ww-subtle"
              >
                ‹
              </button>
              <span className="text-[13px] font-extrabold tabular-nums">
                {pickerYear}
              </span>
              <button
                type="button"
                aria-label="Próximo ano"
                onClick={() => setPickerYear((year) => year + 1)}
                className="size-7 cursor-pointer rounded-lg text-[14px] font-bold text-ww-text-2 hover:bg-ww-subtle"
              >
                ›
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1">
              {MONTHS.map((label, index) => {
                const key = `${pickerYear}-${String(index + 1).padStart(2, "0")}`;
                const selected = key === month;
                const current = key === currentMonth;

                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      onPickerOpenChange(false);
                      onNavigate(key);
                    }}
                    className={`h-9 cursor-pointer rounded-lg text-[12px] capitalize ${
                      selected
                        ? "bg-ww-accent font-extrabold text-ww-on-accent"
                        : current
                          ? "bg-ww-subtle font-semibold text-ww-text"
                          : "font-semibold text-ww-text-2 hover:bg-ww-subtle"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {pending && <FetchingBadge />}
    </div>
  );
}
