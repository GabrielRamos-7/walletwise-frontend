"use client";

import { useLayoutEffect, useRef } from "react";
import { formatBRL } from "@/lib/format";

/** Formatters are named, not passed in: a server component cannot hand a
 *  function to this client component. */
const FORMATS = {
  brl: (value: number) => formatBRL(value),
  /** "− R$ 1,00" for negatives, the headline balance. */
  signed: (value: number) =>
    `${value < 0 ? "− " : ""}${formatBRL(Math.abs(value))}`,
  /** "+ R$ 1,00", a gain. */
  income: (value: number) => `+ ${formatBRL(Math.abs(value))}`,
  /** "− R$ 1,00", an expense. */
  expense: (value: number) => `− ${formatBRL(Math.abs(value))}`,
  /** Signed by direction: the period result. */
  result: (value: number) =>
    `${value < 0 ? "−" : "+"} ${formatBRL(Math.abs(value))}`,
  /** A plain count, rounded so the animation never shows fractions. */
  integer: (value: number) => String(Math.round(value)),
} as const;

/**
 * Counts a figure up from its previous value (zero on first paint), the way the
 * design animates the balance and the month tiles. The final text is rendered
 * by the server, so with scripts off or reduced motion on, the number is simply
 * there; the animation only drives `textContent` and never React state.
 */
export function CountUp({
  value,
  format = "brl",
  duration = 1.2,
  className,
}: {
  value: number;
  format?: keyof typeof FORMATS;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const fmt = FORMATS[format];
  const shown = useRef(0);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      shown.current = value;
      node.textContent = fmt(value);
      return;
    }

    const from = shown.current;
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / (duration * 1000));
      const eased = 1 - Math.pow(1 - t, 3);
      shown.current = from + (value - from) * eased;
      node.textContent = fmt(shown.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };

    node.textContent = fmt(from);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, fmt, duration]);

  return (
    <span ref={ref} className={className}>
      {fmt(value)}
    </span>
  );
}
