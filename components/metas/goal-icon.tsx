import type { GoalColor, GoalIcon } from "@/lib/goals";

/** The seven goal glyphs, traced from the design handoff. */
const PATHS: Record<GoalIcon, string[]> = {
  shield: ["M12 3.5l7.2 2.9v5.8c0 4.1-3.1 6.8-7.2 8.3-4.1-1.5-7.2-4.2-7.2-8.3V6.4z"],
  plane: ["M3 12.5l17.5-6.5L14 20.5l-2.6-5.9z", "M11.4 14.6L20.5 6"],
  laptop: ["M5 6.5h14v9H5z", "M2.5 18.5h19"],
  home: ["M4.5 11L12 4.5l7.5 6.5v8.5h-15z", "M10 19.5v-5h4v5"],
  book: ["M6 4.5h9a2 2 0 012 2v13H8a2 2 0 01-2-2z", "M6 17.5h11"],
  car: ["M4.5 15.5l1.7-5.5h11.6l1.7 5.5v3h-15z", "M7.5 18.5v1.5", "M16.5 18.5v1.5"],
  box: ["M12 3.5l8 4v9l-8 4-8-4v-9z", "M4 7.5l8 4 8-4", "M12 11.5v9"],
};

/** A goal's colour is a ramp slot, so it resolves in both themes. */
export function goalColorVar(color: GoalColor) {
  return `var(--ww-${color})`;
}

export function GoalGlyph({
  icon,
  size = 18,
}: {
  icon: GoalIcon;
  size?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {PATHS[icon].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/**
 * The rounded tile behind a goal's glyph: the goal's own colour washed over the
 * neutral surface, the same 12–14% mix the payment-method tiles use.
 */
export function GoalIconTile({
  icon,
  color,
  size = 34,
}: {
  icon: GoalIcon;
  color: GoalColor;
  size?: number;
}) {
  const tint = goalColorVar(color);

  return (
    <span
      aria-hidden
      className="flex shrink-0 items-center justify-center rounded-[10px]"
      style={{
        width: size,
        height: size,
        color: tint,
        background: `color-mix(in oklab, ${tint} 14%, var(--ww-subtle))`,
      }}
    >
      <GoalGlyph icon={icon} size={Math.round(size * 0.53)} />
    </span>
  );
}
