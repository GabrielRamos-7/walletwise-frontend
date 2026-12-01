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
        className="flex size-[18px] cursor-help items-center justify-center rounded-full border border-white/15 bg-white/5 text-[11px] font-extrabold text-gray-300 transition-colors hover:border-white/30 hover:text-white"
      >
        ?
      </button>

      {open && (
        <span
          role="tooltip"
          className="pop !right-auto !left-[-6px] !w-[254px] !p-3 text-[12px] leading-[1.5] font-normal text-gray-300"
        >
          {text}
        </span>
      )}
    </span>
  );
}
