"use client";

import { formatMonthLabel, formatSigned } from "@/lib/format";
import { daysInMonth, isoDay, type RecurrenceOccurrence } from "@/lib/recurrences";

const MAX_DOTS = 4;

function signed(occurrence: RecurrenceOccurrence) {
  const value = Number(occurrence.amount);
  return occurrence.type === "DEPOSIT" ? value : -value;
}

/**
 * Every day of the month in one row. Today is filled with the accent, days
 * with an occurrence sit on the subtle surface, and the days already behind
 * are dimmed. The native `title` lists what falls on each day.
 */
export function MonthStrip({
  month,
  occurrences,
  todayIso,
}: {
  month: string;
  occurrences: RecurrenceOccurrence[];
  todayIso: string;
}) {
  const [year, monthNumber] = month.split("-").map(Number);
  const total = daysInMonth(year, monthNumber);

  const byDay = new Map<string, RecurrenceOccurrence[]>();
  for (const occurrence of occurrences) {
    const key = isoDay(occurrence.date);
    byDay.set(key, [...(byDay.get(key) ?? []), occurrence]);
  }

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-ww-border bg-ww-card px-6 py-5 max-[767px]:px-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[17px] font-extrabold tracking-[-0.01em]">
          {formatMonthLabel(month)}
        </h2>
        <div className="flex items-center gap-4 text-[12px] font-bold text-ww-muted">
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="size-2 rounded-full bg-ww-neg" />
            Despesa
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="size-2 rounded-full bg-ww-accent" />
            Ganho
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <ol
          className="grid min-w-[700px] gap-[3px]"
          style={{ gridTemplateColumns: `repeat(${total}, minmax(22px, 1fr))` }}
        >
          {Array.from({ length: total }, (_, index) => {
            const day = index + 1;
            const iso = `${month}-${String(day).padStart(2, "0")}`;
            const items = byDay.get(iso) ?? [];
            const isToday = iso === todayIso;
            const isPast = iso < todayIso;

            const title = items
              .map((item) => `${item.name} ${formatSigned(signed(item))}`)
              .join("\n");

            return (
              <li
                key={iso}
                title={title || undefined}
                className={`flex flex-col items-center gap-1.5 rounded-lg pt-2 pb-2.5 ${
                  isToday
                    ? "bg-ww-accent text-ww-on-accent"
                    : items.length > 0
                      ? "bg-ww-subtle text-ww-text"
                      : "text-ww-text-2"
                } ${isPast ? "opacity-45" : ""}`}
              >
                <span className="text-[11px] font-extrabold tabular-nums">
                  {day}
                </span>
                <span className="flex min-h-[27px] flex-col items-center gap-[3px]">
                  {items.slice(0, MAX_DOTS).map((item, dot) => (
                    <span
                      key={dot}
                      aria-hidden
                      className={`size-1.5 rounded-full ${
                        isToday
                          ? "bg-ww-on-accent"
                          : item.type === "DEPOSIT"
                            ? "bg-ww-accent"
                            : "bg-ww-neg"
                      }`}
                    />
                  ))}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
