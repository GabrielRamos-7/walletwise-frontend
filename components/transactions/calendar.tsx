"use client";

import { useState } from "react";
import { formatDayMonth, toIsoDate } from "@/lib/format";

const WEEKDAYS = ["D", "S", "T", "Q", "Q", "S", "S"];

/** Which side of today a picker refuses to select; "none" allows both. */
type DisabledHalf = "past" | "future" | "none";

type Cell = {
  key: string;
  label: string;
  iso: string | null;
  disabled: boolean;
  className: string;
  style?: React.CSSProperties;
};

/**
 * Month being viewed, as an offset from the current month, clamped so the
 * cursor cannot leave the half of the calendar that is selectable: a date
 * filter looks backwards from today, a deadline picker forwards.
 */
function useMonthCursor(disable: DisabledHalf = "future", anchor?: string | null) {
  const now = new Date();
  // Opens on the anchor's month (the picked date), so a date months away is
  // shown where it is rather than on today.
  const [cursor, setCursor] = useState(() => {
    if (!anchor) return 0;
    const [year, month] = anchor.split("-").map(Number);
    return (year - now.getFullYear()) * 12 + (month - 1 - now.getMonth());
  });
  const view = new Date(now.getFullYear(), now.getMonth() + cursor, 1);

  const label = view.toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });

  return {
    view,
    monthLabel: label.charAt(0).toUpperCase() + label.slice(1),
    prev: () =>
      setCursor((value) =>
        disable === "past" ? Math.max(0, value - 1) : value - 1,
      ),
    next: () =>
      setCursor((value) =>
        disable === "future" ? Math.min(0, value + 1) : value + 1,
      ),
  };
}

/** Leading blanks + one entry per day, so the grid always starts on a Sunday. */
function buildDays(view: Date) {
  const lead = new Date(view.getFullYear(), view.getMonth(), 1).getDay();
  const daysInMonth = new Date(
    view.getFullYear(),
    view.getMonth() + 1,
    0,
  ).getDate();
  const todayIso = toIsoDate(new Date());

  const days: { key: string; day: number | null; iso: string | null; future: boolean }[] =
    [];

  for (let i = 0; i < lead; i++) {
    days.push({ key: `blank-${i}`, day: null, iso: null, future: false });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = toIsoDate(new Date(view.getFullYear(), view.getMonth(), day));
    days.push({ key: iso, day, iso, future: iso > todayIso });
  }

  return days;
}

function MonthNav({
  label,
  onPrev,
  onNext,
}: {
  label: string;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <button
        type="button"
        aria-label="Mês anterior"
        onClick={onPrev}
        className="size-7 cursor-pointer rounded-lg text-[14px] font-bold text-ww-text-2 hover:bg-ww-subtle"
      >
        ‹
      </button>
      <div className="text-[13px] font-extrabold text-ww-text">{label}</div>
      <button
        type="button"
        aria-label="Próximo mês"
        onClick={onNext}
        className="size-7 cursor-pointer rounded-lg text-[14px] font-bold text-ww-text-2 hover:bg-ww-subtle"
      >
        ›
      </button>
    </div>
  );
}

function Grid({
  cells,
  cellHeight,
}: {
  cells: Cell[];
  cellHeight: string;
}) {
  return (
    <div className="grid grid-cols-7 gap-0.5">
      {WEEKDAYS.map((weekday, index) => (
        <div
          key={`wd-${index}`}
          className="pb-1 text-center text-[10px] font-bold text-ww-muted-2"
        >
          {weekday}
        </div>
      ))}
      {cells.map((cell) => (
        <button
          key={cell.key}
          type="button"
          disabled={cell.disabled}
          data-iso={cell.iso ?? undefined}
          className={`flex items-center justify-center text-[12px] ${cellHeight} ${cell.className}`}
          style={cell.style}
        >
          {cell.label}
        </button>
      ))}
    </div>
  );
}

/**
 * Range picker. Selection is held as a draft until "Aplicar" so a half-finished
 * range never triggers a query — the design applies on confirm, not on click.
 */
export function RangeCalendar({
  start,
  end,
  onApply,
  onClear,
}: {
  start: string | null;
  end: string | null;
  onApply: (from: string, to: string) => void;
  onClear: () => void;
}) {
  const { view, monthLabel, prev, next } = useMonthCursor();
  const [draftStart, setDraftStart] = useState(start);
  const [draftEnd, setDraftEnd] = useState(end);

  function pick(iso: string) {
    // A complete range restarts the selection; an earlier date flips the ends.
    if (!draftStart || draftEnd) {
      setDraftStart(iso);
      setDraftEnd(null);
    } else if (iso < draftStart) {
      setDraftEnd(draftStart);
      setDraftStart(iso);
    } else {
      setDraftEnd(iso);
    }
  }

  const cells: Cell[] = buildDays(view).map((day) => {
    if (!day.iso) {
      return {
        key: day.key,
        label: "",
        iso: null,
        disabled: true,
        className: "cursor-default",
      };
    }

    const isStart = day.iso === draftStart;
    const isEnd = day.iso === draftEnd;
    const edge = isStart || isEnd;
    const inRange =
      !!draftStart && !!draftEnd && day.iso > draftStart && day.iso < draftEnd;

    const radius =
      isStart && isEnd
        ? "8px"
        : isStart
          ? "8px 4px 4px 8px"
          : isEnd
            ? "4px 8px 8px 4px"
            : inRange
              ? "4px"
              : "8px";

    return {
      key: day.key,
      label: String(day.day),
      iso: day.iso,
      disabled: day.future,
      className: [
        day.future
          ? "cursor-not-allowed text-ww-disabled"
          : "cursor-pointer text-ww-text-3",
        edge ? "bg-ww-accent font-extrabold text-ww-on-accent" : "font-semibold",
        !edge && inRange ? "bg-ww-range-fill" : "",
      ]
        .filter(Boolean)
        .join(" "),
      style: { borderRadius: radius },
    };
  });

  const canApply = !!draftStart && !!draftEnd;

  return (
    <div
      role="dialog"
      aria-label="Selecionar intervalo de datas"
      data-popover="cal"
      className="absolute top-[calc(100%+6px)] right-0 z-30 flex w-[292px] flex-col gap-3 rounded-[14px] border border-ww-border bg-ww-card p-[14px]"
      style={{ boxShadow: "0 18px 40px var(--ww-shadow)" }}
    >
      <MonthNav label={monthLabel} onPrev={prev} onNext={next} />

      {/* One delegated handler beats 35 closures rebuilt on every render. */}
      <div
        onClick={(event) => {
          const iso = (event.target as HTMLElement).dataset.iso;
          if (iso) pick(iso);
        }}
      >
        <Grid cells={cells} cellHeight="h-8" />
      </div>

      <div className="flex flex-col gap-[10px] border-t border-ww-border pt-[10px]">
        <div className="flex items-center justify-between gap-[10px]">
          <div className="text-[11px] text-ww-muted">
            {draftStart && draftEnd
              ? `${formatDayMonth(draftStart)} até ${formatDayMonth(draftEnd)}`
              : draftStart
                ? "Selecione a data final"
                : "Selecione a data inicial"}
          </div>
          <button
            type="button"
            onClick={() => {
              setDraftStart(null);
              setDraftEnd(null);
              onClear();
            }}
            className="cursor-pointer px-0.5 py-1 text-[11px] font-bold text-ww-neg"
          >
            Limpar
          </button>
        </div>
        <button
          type="button"
          disabled={!canApply}
          onClick={() => canApply && onApply(draftStart!, draftEnd!)}
          className={
            canApply
              ? "h-9 w-full cursor-pointer rounded-[10px] bg-ww-accent text-[13px] font-extrabold text-ww-on-accent"
              : "h-9 w-full cursor-not-allowed rounded-[10px] bg-ww-subtle text-[13px] font-extrabold text-ww-disabled"
          }
        >
          Aplicar
        </button>
      </div>
    </div>
  );
}

/** Single-date grid for the create-transaction modal. */
export function SingleDateCalendar({
  value,
  onPick,
  style,
  disable = "future",
  min,
}: {
  value: string | null;
  onPick: (iso: string) => void;
  style?: React.CSSProperties;
  /** Which half of the calendar is unselectable. A transaction happened in the
   *  past; a goal deadline is in the future. */
  disable?: DisabledHalf;
  /** Earliest selectable "YYYY-MM-DD" - an event's end cannot precede its start. */
  min?: string;
}) {
  const { view, monthLabel, prev, next } = useMonthCursor(disable, value);
  const todayIso = toIsoDate(new Date());

  const cells: Cell[] = buildDays(view).map((day) => {
    if (!day.iso) {
      return {
        key: day.key,
        label: "",
        iso: null,
        disabled: true,
        className: "cursor-default",
      };
    }

    const picked = day.iso === value;
    const blocked =
      (disable === "past" && day.iso < todayIso) ||
      (disable === "future" && day.iso > todayIso) ||
      (min !== undefined && day.iso < min);

    return {
      key: day.key,
      label: String(day.day),
      iso: day.iso,
      disabled: blocked,
      className: [
        "rounded-lg",
        blocked
          ? "cursor-not-allowed text-ww-disabled"
          : "cursor-pointer text-ww-text-3",
        picked
          ? "bg-ww-accent font-extrabold text-ww-on-accent"
          : "font-semibold",
      ].join(" "),
    };
  });

  return (
    <div
      role="dialog"
      aria-label="Selecionar data"
      onClick={(event) => {
        event.stopPropagation();
        const iso = (event.target as HTMLElement).dataset.iso;
        if (iso) onPick(iso);
      }}
      className="fixed z-50 flex w-[260px] flex-col gap-3 rounded-[14px] border border-ww-border bg-ww-card p-[14px]"
      style={{ boxShadow: "0 18px 40px var(--ww-shadow)", ...style }}
    >
      <MonthNav label={monthLabel} onPrev={prev} onNext={next} />
      <Grid cells={cells} cellHeight="h-[30px]" />
    </div>
  );
}
