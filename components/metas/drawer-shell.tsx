"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

/**
 * The right-anchored panel both drawers share, styled by the design's `.drawer`
 * and `.drawer-scrim`. It is `position: fixed`, so it escapes the page grid and
 * inherits `data-theme` from the root rather than from any ancestor, which is
 * what keeps the theme switch working while it is open. Mounted closed and
 * opened a frame later so the slide-in transition has something to run from.
 */
export function DrawerShell({
  label,
  onClose,
  children,
}: {
  label: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      requestAnimationFrame(() => setOpen(true)),
    );
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      <div
        aria-hidden
        onClick={onClose}
        className={`drawer-scrim ${open ? "on" : ""}`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={`drawer ${open ? "on" : ""}`}
      >
        <div className="flex items-center justify-between">
          <span className="h-eyebrow">{label}</span>
          <button
            type="button"
            aria-label="Fechar"
            onClick={onClose}
            className="icon-btn"
          >
            <X size={16} aria-hidden />
          </button>
        </div>

        <div className="flex flex-col gap-5">{children}</div>
      </aside>
    </>
  );
}
