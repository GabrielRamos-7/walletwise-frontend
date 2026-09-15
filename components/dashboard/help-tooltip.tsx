"use client";

import { useState } from "react";

/**
 * The "?" affordance beside the Contas title. Opens on hover for pointers and
 * on click for touch, where there is no hover to open it with.
 */
export function HelpTooltip({ text }: { text: string }) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-label="O que é uma conta?"
        onClick={() => setOpen((value) => !value)}
        className="flex size-[18px] cursor-help items-center justify-center rounded-full border border-ww-border bg-ww-subtle text-[12px] font-extrabold text-ww-text-2 hover:border-ww-border-hover hover:text-ww-text"
      >
        ?
      </button>

      {open && (
        <span
          role="tooltip"
          className="absolute top-[calc(100%+8px)] -left-1.5 z-20 w-[254px] rounded-[12px] border border-ww-border-hover bg-ww-card p-3 text-[12px] leading-[1.5] font-normal text-ww-text-2"
          style={{ boxShadow: "0 14px 32px var(--ww-shadow)" }}
        >
          {text}
        </span>
      )}
    </span>
  );
}
