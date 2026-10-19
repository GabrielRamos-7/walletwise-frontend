"use client";

import { PlusIcon } from "lucide-react";
import { formatSigned } from "@/lib/format";
import {
  colorVar,
  placeSpans,
  type CalendarResponse,
  type GridDay,
  type PlacedSpan,
  type Span,
} from "@/lib/calendar";
import { DayMenu, type AddKind } from "./day-menu";

const WEEKDAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const MAX_DOTS = 5;
const GAP = 6;
/** Where the first lane sits under the day head, and each lane's pitch. */
const LANE_TOP = 36;
const LANE_HEIGHT = 20;
const SPAN_INSET = 5;

/**
 * Column geometry for a span inside a 7-column grid with a 6px gap: one
 * column is (100% - 36px) / 7 wide. Ends that carry on into another week sit
 * flush with the cell edge; real starts and ends are inset.
 */
function spanStyle(span: PlacedSpan): React.CSSProperties {
  const column = `((100% - ${GAP * 6}px) / 7)`;
  const columns = span.endCol - span.startCol + 1;
  const insetStart = span.continuesBefore ? 0 : SPAN_INSET;
  const insetEnd = span.continuesAfter ? 0 : SPAN_INSET;

  return {
    top: LANE_TOP + span.lane * LANE_HEIGHT,
    left: `calc(${span.startCol} * (${column} + ${GAP}px) + ${insetStart}px)`,
    width: `calc(${columns} * ${column} + ${columns - 1} * ${GAP}px - ${insetStart + insetEnd}px)`,
    boxShadow: `inset 0 -${span.kind === "event" ? 2 : 1}px 0 ${colorVar(span.color)}`,
  };
}

function SpanBar({ span }: { span: PlacedSpan }) {
  const color = colorVar(span.color);

  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute flex h-[18px] items-center gap-1.5 px-1.5 text-[11px] font-bold ${
        span.kind === "event" ? "text-ww-text" : "text-ww-text-2"
      }`}
      style={spanStyle(span)}
    >
      <span
        className="size-1.5 shrink-0 rounded-full"
        style={
          span.kind === "event"
            ? { background: color }
            : { boxShadow: `inset 0 0 0 1.5px ${color}` }
        }
      />
      <span className="truncate">{span.name}</span>
    </div>
  );
}

function DayCell({
  day,
  column,
  data,
  todayIso,
  laneCount,
  selected,
  menuOpen,
  onSelect,
  onMenuToggle,
  onAdd,
}: {
  day: GridDay;
  column: number;
  data: CalendarResponse;
  todayIso: string;
  laneCount: number;
  selected: boolean;
  menuOpen: boolean;
  onSelect: (iso: string, cell: HTMLElement) => void;
  onMenuToggle: (iso: string) => void;
  onAdd: (kind: AddKind, iso: string) => void;
}) {
  const minHeight = 110 + laneCount * LANE_HEIGHT;

  if (!day.inMonth) {
    return (
      <div
        className="flex rounded-[10px] p-1.5"
        style={{ minHeight, boxShadow: "inset 0 0 0 1px var(--ww-row-border)" }}
      >
        <span className="ml-auto flex h-6 min-w-6 items-center justify-center px-1 text-[12px] font-bold text-ww-disabled tabular-nums">
          {day.day}
        </span>
      </div>
    );
  }

  const entry = data.transactions[day.iso];
  const items = entry?.transactions ?? [];
  const isToday = day.iso === todayIso;

  return (
    <div
      data-keep
      onClick={(event) => onSelect(day.iso, event.currentTarget)}
      className={`group relative flex cursor-pointer flex-col rounded-[10px] p-1.5 transition-[box-shadow,background-color] duration-150 ${
        selected
          ? "shadow-[inset_0_0_0_1.5px_var(--ww-accent)]"
          : "shadow-[inset_0_0_0_1px_var(--ww-border-soft)] hover:shadow-[inset_0_0_0_1px_var(--ww-border-hover)]"
      }`}
      style={{
        minHeight,
        background:
          items.length > 0
            ? "color-mix(in oklab, var(--ww-accent) 7%, var(--ww-card))"
            : "var(--ww-card)",
      }}
    >
      <div className="flex h-6 items-center justify-between">
        <button
          type="button"
          aria-label={`Adicionar em ${day.day}`}
          aria-expanded={menuOpen}
          onClick={(event) => {
            event.stopPropagation();
            onMenuToggle(day.iso);
          }}
          className={`flex size-6 cursor-pointer items-center justify-center rounded-lg border border-ww-border bg-ww-card text-ww-text-2 hover:border-ww-accent hover:text-ww-text ${
            menuOpen
              ? "opacity-100"
              : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
          }`}
        >
          <PlusIcon className="size-3.5" />
        </button>
        <span
          className={`flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-[12px] tabular-nums ${
            isToday
              ? "bg-ww-accent font-extrabold text-ww-on-accent"
              : "font-bold text-ww-text-2"
          }`}
        >
          {day.day}
        </span>
      </div>

      {items.length > 0 && (
        <div className="mt-auto flex items-center gap-1">
          {items.slice(0, MAX_DOTS).map((item) => (
            <span
              key={item.id}
              aria-hidden
              className={`size-1.5 rounded-full ${
                item.type === "DEPOSIT" ? "bg-ww-accent" : "bg-ww-muted-2"
              }`}
            />
          ))}
          {items.length > MAX_DOTS && (
            <span className="text-[10px] font-bold text-ww-muted">
              +{items.length - MAX_DOTS}
            </span>
          )}
        </div>
      )}

      {items.length > 0 && !menuOpen && (
        <span
          role="tooltip"
          className="pointer-events-none absolute bottom-[calc(100%+6px)] left-1/2 z-20 hidden -translate-x-1/2 rounded-[9px] bg-ww-text px-2.5 py-1.5 text-[11px] font-bold whitespace-nowrap text-ww-bg group-hover:block"
        >
          {items.length} {items.length === 1 ? "lançamento" : "lançamentos"} ·{" "}
          {formatSigned(Number(entry!.total))}
        </span>
      )}

      {menuOpen && (
        <DayMenu
          alignRight={column >= 5}
          onPick={(kind) => onAdd(kind, day.iso)}
        />
      )}
    </div>
  );
}

/**
 * Monday-start weeks. Each week row is `position: relative`, so its event and
 * goal bars can be laid across the cells in lanes beneath the day heads.
 */
export function MonthGrid({
  weeks,
  spans,
  data,
  todayIso,
  selectedIso,
  menuIso,
  onSelect,
  onMenuToggle,
  onAdd,
}: {
  weeks: GridDay[][];
  spans: Span[];
  data: CalendarResponse;
  todayIso: string;
  selectedIso: string | null;
  menuIso: string | null;
  onSelect: (iso: string, cell: HTMLElement) => void;
  onMenuToggle: (iso: string) => void;
  onAdd: (kind: AddKind, iso: string) => void;
}) {
  return (
    // No overflow wrapper: it would clip the "+" menu and the day tooltips.
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className="grid grid-cols-7 gap-1.5">
        {WEEKDAYS.map((label) => (
          <div
            key={label}
            className="flex h-[34px] items-center justify-center rounded-lg bg-ww-card text-[12px] font-bold text-ww-muted"
          >
            {label}
          </div>
        ))}
      </div>

      {weeks.map((week) => {
        const { placed, laneCount } = placeSpans(week, spans);

        return (
          <div key={week[0].iso} className="relative grid grid-cols-7 gap-1.5">
            {week.map((day, column) => (
              <DayCell
                key={day.iso}
                day={day}
                column={column}
                data={data}
                todayIso={todayIso}
                laneCount={laneCount}
                selected={day.iso === selectedIso}
                menuOpen={day.iso === menuIso}
                onSelect={onSelect}
                onMenuToggle={onMenuToggle}
                onAdd={onAdd}
              />
            ))}
            {placed.map((span) => (
              <SpanBar key={`${span.kind}-${span.id}`} span={span} />
            ))}
          </div>
        );
      })}
    </div>
  );
}
