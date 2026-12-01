"use client";

import { useState } from "react";
import { CalendarDaysIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { FetchingBadge } from "@/components/fetching-badge";
import { monthTitle, shiftMonth } from "@/lib/calendar";
import { toMonthKey } from "@/lib/format";

const MONTHS = Array.from({ length: 12 }, (_, index) =>
  new Date(2000, index, 1)
    .toLocaleDateString("pt-BR", { month: "short" })
    .replace(".", ""),
);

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

  const [yearText, monthName] = (() => {
    const title = monthTitle(month);
    const index = title.lastIndexOf(" ");
    return [title.slice(index + 1), title.slice(0, index)];
  })();

  return (
    <div className="flex flex-wrap items-center gap-3.5">
      <h1 className="font-geist text-[38px] leading-none font-light tracking-tight max-[767px]:text-[30px]">
        {monthName} <span className="cb-gradient-text">{yearText}</span>
      </h1>

      <div className="stepper">
        <button
          type="button"
          aria-label="Mês anterior"
          onClick={() => onNavigate(shiftMonth(month, -1))}
        >
          <ChevronLeft size={16} aria-hidden />
        </button>
        <button type="button" onClick={() => onNavigate(currentMonth)}>
          Hoje
        </button>
        <button
          type="button"
          aria-label="Próximo mês"
          onClick={() => onNavigate(shiftMonth(month, 1))}
        >
          <ChevronRight size={16} aria-hidden />
        </button>
      </div>

      <div data-keep className="relative">
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={pickerOpen}
          onClick={togglePicker}
          className="ghostbtn"
        >
          <CalendarDaysIcon size={16} aria-hidden className="cb-acc" />
          Mês e ano
        </button>

        {pickerOpen && (
          <div role="dialog" aria-label="Escolher mês e ano" className="mpick">
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                aria-label="Ano anterior"
                onClick={() => setPickerYear((year) => year - 1)}
                className="icon-btn"
              >
                <ChevronLeft size={15} aria-hidden />
              </button>
              <span className="font-geist tnum text-sm font-semibold">
                {pickerYear}
              </span>
              <button
                type="button"
                aria-label="Próximo ano"
                onClick={() => setPickerYear((year) => year + 1)}
                className="icon-btn"
              >
                <ChevronRight size={15} aria-hidden />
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
                    className={`m ${selected ? "sel" : current ? "cur" : ""}`}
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

      <div className="ml-auto flex flex-wrap items-center gap-x-5 gap-y-2 max-[900px]:ml-0">
        <span className="legend-i">
          <i className="dot" style={{ background: "var(--acc)" }} />
          Depósito
        </span>
        <span className="legend-i">
          <i className="dot" style={{ background: "var(--ink-4)" }} />
          Despesa
        </span>
        <span className="legend-i">
          <i className="dot" style={{ background: "var(--ww-e-blue)" }} />
          Evento
        </span>
        <span className="legend-i">
          <i
            className="dot"
            style={{ boxShadow: "inset 0 0 0 1.5px var(--ww-c6)" }}
          />
          Meta (prazo)
        </span>
      </div>
    </div>
  );
}
