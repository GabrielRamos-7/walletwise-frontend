"use client";

import { useSyncExternalStore } from "react";

type Theme = "dark" | "light";

/**
 * `data-theme` on <html> is the source of truth — the inline script in the root
 * layout stamps it before paint, and this component reads it back rather than
 * keeping a second copy in React state. Subscribing to it through
 * useSyncExternalStore is what lets the server render "dark" and the client
 * correct itself after hydration without a setState-in-effect cascade.
 */
let listeners: (() => void)[] = [];

function subscribe(onChange: () => void) {
  listeners.push(onChange);
  return () => {
    listeners = listeners.filter((listener) => listener !== onChange);
  };
}

function getSnapshot(): Theme {
  return document.documentElement.getAttribute("data-theme") === "light"
    ? "light"
    : "dark";
}

/** Dark is the default, so that is what the server markup assumes. */
function getServerSnapshot(): Theme {
  return "dark";
}

function setTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  // Private modes throw on write; the toggle still works, it just won't persist.
  try {
    localStorage.setItem("ww-theme", theme);
  } catch {}
  listeners.forEach((listener) => listener());
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isLight = theme === "light";

  return (
    <button
      type="button"
      role="switch"
      aria-label="Alternar tema"
      aria-checked={isLight}
      onClick={() => setTheme(isLight ? "dark" : "light")}
      className="ww-switch"
    >
      <span className="ww-sun" aria-hidden>
        ☀
      </span>
      <span className="ww-moon" aria-hidden>
        ☾
      </span>
      <span className="ww-knob" aria-hidden />
    </button>
  );
}
