"use client";

import { CATEGORY_COLORS } from "@/lib/category-colors";
import { formatSigned } from "@/lib/format";
import { isoDay, type RecurrenceOccurrence } from "@/lib/recurrences";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Local midnight of a "YYYY-MM-DD", for day arithmetic and weekday names. */
function localDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function relativeLabel(iso: string, todayIso: string) {
  const days = Math.round(
    (localDate(iso).getTime() - localDate(todayIso).getTime()) / DAY_MS,
  );
  if (days === 0) return "Hoje";
  if (days === 1) return "Amanhã";
  return `Em ${days} dias`;
}

/** "seg", "ter"… without the trailing dot. */
function weekday(iso: string) {
  return localDate(iso)
    .toLocaleDateString("pt-BR", { weekday: "short" })
    .replace(".", "");
}

/** What is still to come this month, one row per day that has something. */
export function AgendaCard({
  occurrences,
  todayIso,
}: {
  occurrences: RecurrenceOccurrence[];
  todayIso: string;
}) {
  const days = new Map<string, RecurrenceOccurrence[]>();
  for (const occurrence of occurrences) {
    const key = isoDay(occurrence.date);
    if (key < todayIso) continue;
    days.set(key, [...(days.get(key) ?? []), occurrence]);
  }

  return (
    <section className="card flex flex-col px-6 py-5 max-[767px]:px-5">
      <h2 className="font-geist pb-1.5 text-[17px] font-semibold tracking-[-0.01em]">
        Agenda
      </h2>

      {days.size === 0 ? (
        <p className="py-6 text-center text-[13px] text-gray-500">
          Nenhum pagamento restante neste mês.
        </p>
      ) : (
        <ul>
          {[...days].map(([iso, items], dayIndex) => {
            const isToday = iso === todayIso;
            // Money in before money out on a shared day.
            const sorted = [...items].sort(
              (a, b) =>
                Number(b.type === "DEPOSIT") - Number(a.type === "DEPOSIT"),
            );

            return (
              <li
                key={iso}
                className="grid grid-cols-[52px_1fr] gap-3.5 border-t border-white/[0.06] py-3 first:border-t-0"
                style={{
                  animation: `animationIn .6s var(--ease-out) ${dayIndex * 0.06}s both`,
                }}
              >
                <div
                  className={`flex size-[52px] flex-col items-center justify-center rounded-[12px] transition-transform duration-500 hover:scale-105 ${
                    isToday
                      ? "bg-gradient-to-br from-cyan-400 to-emerald-400 text-[#00110d] shadow-[0_0_22px_-4px_var(--acc)]"
                      : "bg-white/[0.06]"
                  }`}
                >
                  <span className="font-geist tnum text-[18px] leading-none font-semibold">
                    {Number(iso.slice(8, 10))}
                  </span>
                  <span className="mt-1 text-[10px] font-bold uppercase">
                    {weekday(iso)}
                  </span>
                </div>

                <div className="flex min-w-0 flex-col gap-1.5">
                  <span className="text-[12px] font-bold text-gray-500">
                    {relativeLabel(iso, todayIso)}
                  </span>
                  {sorted.map((item) => {
                    const value = Number(item.amount);
                    return (
                      <div
                        key={item.recurrentTransactionId}
                        className="flex items-center justify-between gap-3"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span
                            aria-hidden
                            className="size-2 shrink-0 rounded-full"
                            style={{ background: CATEGORY_COLORS[item.category] }}
                          />
                          <span className="truncate text-[14px] font-bold">
                            {item.name}
                          </span>
                        </span>
                        <span
                          className={`tnum shrink-0 text-[14px] font-bold ${
                            item.type === "DEPOSIT" ? "text-emerald-300" : ""
                          }`}
                        >
                          {formatSigned(item.type === "DEPOSIT" ? value : -value)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
