"use client";

import { useEffect } from "react";

/**
 * Page-wide pointer behaviours from the design: the soft spotlight that follows
 * the cursor across a `.card`, and the ripple on any `[data-ripple]` button.
 * Both are delegated from the document, so components only opt in with a class
 * or attribute and need no handlers of their own.
 */
export function DesignChrome() {
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const card = (event.target as Element | null)?.closest?.(".card");
      if (!(card instanceof HTMLElement)) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    };

    const onClick = (event: MouseEvent) => {
      const button = (event.target as Element | null)?.closest?.(
        "[data-ripple]",
      );
      if (!(button instanceof HTMLElement)) return;
      if ((button as HTMLButtonElement).disabled) return;

      const rect = button.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const dot = document.createElement("span");
      dot.className = "cb-ripple-dot";
      dot.style.cssText = `width:${size}px;height:${size}px;left:${
        event.clientX - rect.left - size / 2
      }px;top:${event.clientY - rect.top - size / 2}px`;
      button.appendChild(dot);
      setTimeout(() => dot.remove(), 750);
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return null;
}

/** The fixed background layers: the aurora and the three drifting blobs. */
export function DesignBackground() {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="cb-aurora absolute inset-0 opacity-70" />
      </div>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
      >
        <div className="blob blob-1 absolute top-[6%] left-[10%] h-[30rem] w-[30rem] rounded-full bg-cyan-600/10 blur-[140px]" />
        <div className="blob blob-2 absolute top-[35%] right-[5%] h-[28rem] w-[28rem] rounded-full bg-emerald-600/10 blur-[140px]" />
        <div className="blob blob-3 absolute bottom-[-8rem] left-[30%] h-[26rem] w-[26rem] rounded-full bg-teal-400/10 blur-[140px]" />
      </div>
    </>
  );
}
