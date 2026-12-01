"use client";

import { useEffect, useState } from "react";
import { goalColorVar } from "./goal-icon";
import type { GoalColor } from "@/lib/goals";

/**
 * The progress track plus the **pace marker**, the thin bar showing where the
 * user should be today. The marker is what lets someone read on-pace from
 * behind-pace without reading any numbers, so it is the point of the component.
 *
 * A goal with no deadline has no expected position: the marker is rendered but
 * transparent, keeping the track's height identical either way. The bar and the
 * marker mount at zero and settle a frame later, which is what animates them.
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
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      requestAnimationFrame(() => setSettled(true)),
    );
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div
      className="gp"
      style={{ height, ["--gc" as string]: goalColorVar(color) }}
    >
      <i style={{ width: settled ? `${progressPct}%` : 0 }} />
      <b
        aria-hidden
        style={{
          left: settled ? `${expectedPct ?? 0}%` : 0,
          height: height + 8,
          opacity: expectedPct === null ? 0 : 1,
        }}
      />
    </div>
  );
}
