"use client";

import { useEffect } from "react";

/**
 * The right-anchored panel both drawers share. It is `position: fixed`, so it
 * escapes the page grid and inherits `data-theme` from the root rather than
 * from any ancestor — which is what keeps the theme switch working while it is
 * open.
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
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <>
      <div
        aria-hidden
        onClick={onClose}
        className="fixed inset-0 z-40"
        style={{ background: "var(--ww-shadow)" }}
      />

      <aside
        role="dialog"
        aria-label={label}
        className="ww-slide fixed top-0 right-0 z-50 flex h-full w-[432px] flex-col gap-5 overflow-y-auto border-l border-ww-border bg-ww-bg px-6 pt-[26px] pb-11 max-[560px]:w-full max-[560px]:border-l-0"
        style={{ boxShadow: "-22px 0 60px var(--ww-shadow)" }}
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold tracking-[0.1em] text-ww-muted uppercase">
            {label}
          </span>
          <button
            type="button"
            aria-label="Fechar"
            onClick={onClose}
            className="flex size-[30px] cursor-pointer items-center justify-center rounded-lg text-[15px] text-ww-muted hover:bg-ww-subtle hover:text-ww-text"
          >
            ✕
          </button>
        </div>

        {children}
      </aside>
    </>
  );
}
