import Link from "next/link";
import { getSession } from "@/lib/get-session";
import { ThemeToggle } from "@/components/theme-toggle";
import { TimeZoneSync } from "@/components/time-zone-sync";

/** `disabled` marks a destination that does not exist yet: the design renders
 *  those dimmed and inert rather than linking to a 404. */
const NAV: { label: React.ReactNode; href: string; disabled?: boolean }[] = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Transações", href: "/transactions" },
  { label: "Recorrentes", href: "/recorrentes" },
  { label: "Metas", href: "/metas" },
  { label: "Calendário", href: "/calendario" },
  {
    // Wordmark, so it carries the logo's weight contrast and tracking rather
    // than the plain nav type.
    label: (
      <span className="font-bold tracking-[-0.02em]">
        wallet<span className="font-normal">wise</span> AI
      </span>
    ),
    href: "/ai",
  },
  { label: "Assinatura", href: "/subscriptions" },
];

function initials(name: string) {
  return name
    .split(" ")
    .filter((word) => word.length > 2)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

/**
 * Everything in the sidebar that needs no data: logo, nav and the theme switch.
 * The user card is a slot, so the loading fallback can drop a skeleton where the
 * session-derived name goes without restating any of this geometry.
 */
export function SidebarFrame({
  active,
  children,
}: {
  active: string;
  children: React.ReactNode;
}) {
  return (
    <aside className="flex flex-col gap-9 border-r border-ww-border-soft px-5 py-8">
      <div className="flex items-center px-[10px]">
        <div className="text-[19px] font-bold tracking-[-0.02em]">
          wallet<span className="font-normal text-ww-muted">wise</span>
        </div>
      </div>

      <nav className="flex flex-col gap-1">
        {NAV.map((item) => {
          const isActive = item.href === active;

          if (item.disabled) {
            return (
              <span
                key={item.href}
                aria-disabled
                className="pointer-events-none rounded-[12px] px-[14px] py-[11px] text-[14px] font-semibold text-ww-disabled"
              >
                {item.label}
              </span>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={
                isActive
                  ? "rounded-[12px] bg-ww-card px-[14px] py-[11px] text-[14px] font-bold text-ww-text"
                  : "rounded-[12px] px-[14px] py-[11px] text-[14px] font-semibold text-ww-muted hover:bg-ww-card hover:text-ww-text"
              }
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex justify-start pl-1">
        <ThemeToggle />
      </div>

      {children}
    </aside>
  );
}

/** The user card is the only part of the sidebar that waits on the session. */
export const USER_CARD =
  "flex items-center gap-[11px] rounded-[12px] border border-ww-border bg-ww-card px-[14px] py-3";

export async function Sidebar({ active }: { active: string }) {
  const session = await getSession();
  const name = session?.user.name ?? "Minha conta";

  return (
    <SidebarFrame active={active}>
      {/* Here because every signed-in page renders the sidebar. */}
      {session && <TimeZoneSync stored={session.user.timeZone} />}
      <div className={USER_CARD}>
        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ww-avatar text-[12px] font-bold text-ww-text-2">
          {initials(name)}
        </div>
        <div className="flex min-w-0 flex-col gap-px">
          <div className="truncate text-[13px] font-bold">{name}</div>
          <div className="text-[11px] text-ww-muted-2">Plano Pro</div>
        </div>
      </div>
    </SidebarFrame>
  );
}
