"use client";

import { CalendarRangeIcon, PlusIcon, RepeatIcon } from "lucide-react";

export type AddKind = "transaction" | "recurrence" | "event";

const ITEMS: { kind: AddKind; label: string; Icon: typeof PlusIcon }[] = [
  { kind: "transaction", label: "Adicionar transação", Icon: PlusIcon },
  {
    kind: "recurrence",
    label: "Adicionar transação recorrente",
    Icon: RepeatIcon,
  },
  { kind: "event", label: "Adicionar evento", Icon: CalendarRangeIcon },
];

/**
 * The "+" menu under a day's head. It opens toward the left on the weekend
 * columns so it never runs off the grid's right edge.
 */
export function DayMenu({
  alignRight,
  onPick,
}: {
  alignRight: boolean;
  onPick: (kind: AddKind) => void;
}) {
  return (
    <div
      role="menu"
      data-keep
      onClick={(event) => event.stopPropagation()}
      className={`absolute top-[34px] z-30 flex w-[232px] animate-ww-rise flex-col rounded-[12px] border border-ww-border bg-ww-card p-1.5 ${
        alignRight ? "right-1.5" : "left-1.5"
      }`}
      style={{ boxShadow: "0 18px 40px var(--ww-shadow)" }}
    >
      {ITEMS.map(({ kind, label, Icon }) => (
        <button
          key={kind}
          type="button"
          role="menuitem"
          onClick={() => onPick(kind)}
          className="flex cursor-pointer items-center gap-2.5 rounded-[9px] px-2.5 py-[9px] text-left text-[13px] font-bold text-ww-text hover:bg-ww-subtle"
        >
          <span
            aria-hidden
            className="flex size-[26px] shrink-0 items-center justify-center rounded-lg bg-ww-subtle text-ww-accent-ink"
          >
            <Icon className="size-3.5" />
          </span>
          {label}
        </button>
      ))}
    </div>
  );
}
