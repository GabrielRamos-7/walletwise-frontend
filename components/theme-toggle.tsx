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
      className="relative h-[28px] w-[54px] shrink-0 cursor-pointer rounded-full border border-ww-border bg-ww-subtle p-0 transition-colors duration-[260ms] hover:border-ww-border-hover"
    >
      <span
        aria-hidden
        className="absolute top-1/2 left-[9px] -translate-y-1/2 text-[11px] leading-none text-ww-muted-2 transition-opacity duration-[260ms]"
        style={{ opacity: isLight ? 0 : 1 }}
      >
        ☀
      </span>
      <span
        aria-hidden
        className="absolute top-1/2 right-[9px] -translate-y-1/2 text-[11px] leading-none text-ww-muted-2 transition-opacity duration-[260ms]"
        style={{ opacity: isLight ? 1 : 0 }}
      >
        ☾
      </span>
      <span
        aria-hidden
        className="absolute top-[3px] left-[3px] size-[20px] rounded-full bg-ww-accent"
        style={{
          transform: `translateX(${isLight ? "0px" : "26px"})`,
          boxShadow: "0 2px 6px var(--ww-shadow)",
          transition: "transform 320ms cubic-bezier(0.34, 1.36, 0.64, 1)",
        }}
      />
    </button>
  );
}
