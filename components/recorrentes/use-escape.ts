"use client";

import { useEffect } from "react";

/** Closes an overlay on Escape - every modal and dialog on this page uses it. */
export function useEscape(onEscape: () => void) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onEscape();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onEscape]);
}
