"use client";

import { useState } from "react";

/** Mixes the accent between the Aura cyan and the Ledger emerald by driving
 *  `--blend` on <html>; every accent in the app derives from it. */
export function BlendSlider() {
  const [value, setValue] = useState(35);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="h-eyebrow">Blend</span>
        <span className="font-geist tnum text-[11px] text-gray-400">
          {value}%
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        className="cb-range"
        aria-label="Blend entre Aura e Ledger"
        onChange={(event) => {
          const next = Number(event.target.value);
          setValue(next);
          document.documentElement.style.setProperty(
            "--blend",
            String(next / 100),
          );
        }}
      />
      <div className="font-geist mt-2 flex justify-between text-[10px] text-gray-500">
        <span>Aura</span>
        <span>Ledger</span>
      </div>
    </div>
  );
}
