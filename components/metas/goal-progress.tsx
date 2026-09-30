import { goalColorVar } from "./goal-icon";
import type { GoalColor } from "@/lib/goals";

/**
 * The progress track plus the **pace marker** — the thin bar showing where the
 * user should be today. The marker is what lets someone read on-pace from
 * behind-pace without reading any numbers, so it is the point of the component.
 *
 * A goal with no deadline has no expected position: the marker is rendered but
 * transparent, keeping the track's height identical either way.
 */
export function GoalProgress({
  progressPct,
  expectedPct,
  color,
  height = 10,
}: {
  progressPct: number;
  expectedPct: number | null;
  color: GoalColor;
  height?: number;
}) {
  return (
    <div
      className="relative w-full overflow-hidden rounded-full bg-ww-subtle"
      style={{ height }}
    >
      <div
        className="h-full rounded-full"
        style={{
          width: `${progressPct}%`,
          background: goalColorVar(color),
          transition: "width 520ms cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      />

      <span
        aria-hidden
        className="absolute top-1/2 w-0.5 -translate-y-1/2 rounded-[1px] bg-ww-text-2"
        style={{
          left: `${expectedPct ?? 0}%`,
          height: height + 8,
          opacity: expectedPct === null ? 0 : 1,
        }}
      />
    </div>
  );
}
