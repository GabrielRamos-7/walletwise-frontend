"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef } from "react";
import {
  ArrowLeftRight,
  Calendar,
  CreditCard,
  LayoutDashboard,
  Repeat,
  Sparkle,
  Target,
} from "lucide-react";

const ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/transactions", label: "Transações", icon: ArrowLeftRight },
  { href: "/recorrentes", label: "Recorrentes", icon: Repeat },
  { href: "/metas", label: "Metas", icon: Target },
  { href: "/calendario", label: "Calendário", icon: Calendar },
  { href: "/ai", label: "walletwise AI", icon: Sparkle },
  { href: "/subscriptions", label: "Assinatura", icon: CreditCard },
] as const;

/**
 * The sidebar links. A single pill slides to whichever item is hovered or
 * focused and settles back on the current page, which is why the nav is
 * measured on the client instead of styling each link's own background.
 */
export function SidebarNav({ active }: { active: string }) {
  const navRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);

  const place = useCallback((el: Element | null) => {
    const pill = pillRef.current;
    if (!pill) return;
    if (!(el instanceof HTMLElement)) {
      pill.style.opacity = "0";
      return;
    }
    pill.style.opacity = "1";
    pill.style.height = `${el.offsetHeight}px`;
    pill.style.transform = `translateY(${el.offsetTop}px)`;
  }, []);

  const settle = useCallback(() => {
    place(navRef.current?.querySelector("[aria-current=page]") ?? null);
  }, [place]);

  useEffect(() => {
    settle();
    const timer = setTimeout(settle, 300);
    window.addEventListener("resize", settle);
    document.fonts?.ready.then(settle);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", settle);
    };
  }, [settle, active]);

  return (
    <nav
      id="nav"
      ref={navRef}
      className="relative flex flex-col gap-1"
      aria-label="Principal"
      onMouseLeave={settle}
    >
      <span id="nav-pill" ref={pillRef} />
      {ITEMS.map(({ href, label, icon: Icon }) => {
        const isAi = href === "/ai";

        return (
          <Link
            key={href}
            href={href}
            className="nav-item"
            aria-current={href === active ? "page" : undefined}
            onMouseEnter={(event) => place(event.currentTarget)}
            onFocus={(event) => place(event.currentTarget)}
            onClick={() => document.body.classList.remove("nav-open")}
          >
            <Icon
              size={18}
              strokeWidth={2}
              className={isAi ? "!text-emerald-300" : undefined}
            />
            {isAi ? (
              <span className="font-geist tracking-[-0.02em]">
                <b className="font-bold">wallet</b>
                <span className="font-light">wise</span>{" "}
                <span className="cb-gradient-text font-semibold">AI</span>
              </span>
            ) : (
              label
            )}
          </Link>
        );
      })}
    </nav>
  );
}
