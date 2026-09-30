"use client";

import { FetchingBadge } from "@/components/fetching-badge";
import { GOAL_FILTERS, type GoalFilterId } from "@/lib/goal-status";

export function StatusFilters({
  active,
  counts,
  pending,
  onSelect,
}: {
  active: GoalFilterId;
  /** Counts over the full set, never the filtered view. */
  counts: Record<GoalFilterId, number>;
  pending: boolean;
  onSelect: (id: GoalFilterId) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {GOAL_FILTERS.map((filter) => {
          const selected = filter.id === active;

          return (
            <button
              key={filter.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(filter.id)}
              className={`cursor-pointer rounded-full border px-[15px] py-2 text-[13px] font-semibold ${
                selected
                  ? "border-ww-accent bg-ww-card text-ww-text"
                  : "border-ww-border bg-transparent text-ww-muted hover:border-ww-border-hover hover:text-ww-text"
              }`}
            >
              {filter.label}{" "}
              <span className="text-ww-muted-2">{counts[filter.id]}</span>
            </button>
          );
        })}

        {pending && <FetchingBadge />}
      </div>

      <p className="flex items-center gap-2 text-[12px] text-ww-muted-2">
        <span
          aria-hidden
          className="inline-block h-3.5 w-0.5 rounded-[1px] bg-ww-text-2"
        />
        a marca mostra onde você deveria estar hoje
      </p>
    </div>
  );
}
