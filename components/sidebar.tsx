import Link from "next/link";
import { X } from "lucide-react";
import { getSession } from "@/lib/get-session";
import { BlendSlider } from "@/components/blend-slider";
import { InfinityMark } from "@/components/infinity-mark";
import { MobileNav } from "@/components/mobile-nav";
import { SidebarNav } from "@/components/sidebar-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { TimeZoneSync } from "@/components/time-zone-sync";
import { UserMenu } from "@/components/user-menu";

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
 * Everything in the sidebar that needs no data: logo, nav, theme and blend
 * controls. The user card is a slot, so the loading fallback can drop a skeleton
 * where the session-derived name goes without restating any of this geometry.
 */
export function SidebarFrame({
  active,
  children,
}: {
  active: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <MobileNav />
      <aside
        id="side"
        className="flex flex-col gap-9 overflow-y-auto border-r border-white/[0.06] bg-black/50 px-5 py-8 backdrop-blur-2xl min-[768px]:sticky min-[768px]:top-0 min-[768px]:h-screen"
      >
        <div className="flex items-center justify-between px-[10px]">
          <Link
            href="/dashboard"
            className="group font-geist inline-flex items-center gap-2.5 text-[20px] tracking-[-0.02em]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-cyan-400/20 to-emerald-400/20 transition-transform duration-500 group-hover:rotate-[20deg]">
              <InfinityMark />
            </span>
            <span>
              <b className="font-semibold">wallet</b>
              <span className="font-light text-gray-500">wise</span>
            </span>
          </Link>
          <button
            type="button"
            aria-label="Fechar menu"
            className="text-gray-400 hover:text-white min-[768px]:hidden"
            data-nav-close
          >
            <X size={20} aria-hidden />
          </button>
        </div>

        <SidebarNav active={active} />

        <div className="mt-auto flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <span className="h-eyebrow">Tema</span>
            <ThemeToggle />
          </div>
          <BlendSlider />
          {children}
        </div>
      </aside>
    </>
  );
}

/** The user card is the only part of the sidebar that waits on the session. */
export const USER_CARD =
  "flex items-center gap-[11px] rounded-[14px] border border-white/10 bg-white/[0.04] px-[14px] py-3";

export async function Sidebar({ active }: { active: string }) {
  const session = await getSession();
  const name = session?.user.name ?? "Minha conta";

  return (
    <SidebarFrame active={active}>
      {/* Here because every signed-in page renders the sidebar. */}
      {session && <TimeZoneSync stored={session.user.timeZone} />}
      <UserMenu name={name} initials={initials(name)} />
    </SidebarFrame>
  );
}
