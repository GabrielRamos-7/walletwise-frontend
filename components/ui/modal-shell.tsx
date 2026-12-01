"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

type Tone = "accent" | "danger";

/**
 * The design's dialog frame: a blurred scrim, and a panel that rises in from
 * 30px low with a blur, wrapped in the gradient `rim` and lit by two soft orbs
 * (cyan and emerald, or rose for destructive confirmations).
 *
 * The overlay is mounted already "on" and gets `is-open` two frames later, which
 * is what lets the CSS transition play on entry. Closing is the caller's job:
 * `onClose` fires from the scrim; Escape stays with each dialog because some of
 * them have inner popovers that take it first.
 */
export function ModalShell({
  onClose,
  label,
  role = "dialog",
  maxWidth,
  tone = "accent",
  children,
}: {
  onClose: () => void;
  label: string;
  role?: "dialog" | "alertdialog";
  maxWidth?: number;
  tone?: Tone;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setOpen(true));
    });
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <div
      className={`ov is-on ${open ? "is-open" : ""}`}
      role={role}
      aria-modal="true"
      aria-label={label}
    >
      <div className="scrim" onClick={onClose} />
      <div className="panel" style={maxWidth ? { maxWidth } : undefined}>
        <div className="rim !rounded-3xl">
          <div className="relative overflow-hidden rounded-3xl bg-[#0A0B0E]/95 p-7 backdrop-blur-xl">
            {tone === "danger" ? (
              <div className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-rose-500/15 blur-3xl" />
            ) : (
              <>
                <div className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-cyan-500/15 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-emerald-500/15 blur-3xl" />
              </>
            )}
            <div className="relative flex max-h-[calc(88vh-3.5rem)] flex-col gap-5 overflow-y-auto">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Eyebrow + Geist title, with the close button, at the top of a dialog. */
export function ModalHeader({
  eyebrow,
  title,
  onClose,
}: {
  eyebrow: string;
  title: string;
  onClose: () => void;
}) {
  return (
    <div className="flex items-start justify-between">
      <div>
        <div className="h-eyebrow mb-2">{eyebrow}</div>
        <h3 className="font-geist text-2xl font-semibold tracking-tight">
          {title}
        </h3>
      </div>
      <button
        type="button"
        aria-label="Fechar"
        onClick={onClose}
        className="icon-btn"
      >
        <X size={16} aria-hidden />
      </button>
    </div>
  );
}
