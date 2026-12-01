"use client";

import { useEffect } from "react";
import { Menu } from "lucide-react";

/**
 * Below 768px the sidebar is an off-canvas drawer (see `#side` in design.css).
 * This renders its trigger bar and the scrim, and toggles `nav-open` on <body>.
 */
export function MobileNav() {
  useEffect(() => {
    const scrim = document.getElementById("drawer-scrim");
    const sync = () => {
      const open = document.body.classList.contains("nav-open");
      if (!scrim) return;
      scrim.style.opacity = open ? "1" : "0";
      scrim.style.pointerEvents = open ? "auto" : "none";
    };
    const observer = new MutationObserver(sync);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });
    const onClick = (event: MouseEvent) => {
      if ((event.target as Element).closest?.("[data-nav-close]")) {
        document.body.classList.remove("nav-open");
      }
    };
    document.addEventListener("click", onClick);
    sync();
    return () => {
      observer.disconnect();
      document.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <>
      <div
        id="drawer-scrim"
        className="pointer-events-none fixed inset-0 z-[80] bg-black/70 opacity-0 backdrop-blur-sm min-[768px]:hidden"
        onClick={() => document.body.classList.remove("nav-open")}
      />
      <div className="fixed inset-x-0 top-0 z-[70] px-4 pt-3 min-[768px]:hidden">
        <div className="rim !rounded-full">
          <div className="flex items-center justify-between rounded-full bg-black/60 px-5 py-3 backdrop-blur-xl">
            <span className="font-geist text-[18px] tracking-[-0.02em]">
              <b className="font-semibold">wallet</b>
              <span className="font-light text-gray-500">wise</span>
            </span>
            <button
              type="button"
              aria-label="Abrir menu"
              onClick={() => document.body.classList.add("nav-open")}
              className="flex h-9 w-9 items-center justify-center text-gray-300 hover:text-white"
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
