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
      className="menu"
      style={alignRight ? { right: 6 } : { left: 6 }}
    >
      {ITEMS.map(({ kind, label, Icon }) => (
        <button
          key={kind}
          type="button"
          role="menuitem"
          onClick={() => onPick(kind)}
        >
          <i aria-hidden>
            <Icon className="size-3.5" />
          </i>
          {label}
        </button>
      ))}
    </div>
  );
}
