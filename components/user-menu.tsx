"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";

/** The sidebar's account card; opens a small menu with the sign-out action. */
export function UserMenu({
  name,
  initials,
}: {
  name: string;
  initials: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [open]);

  async function signOut() {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(event) => {
          event.stopPropagation();
          setOpen((value) => !value);
        }}
        className="flex w-full items-center gap-[11px] rounded-[14px] border border-white/10 bg-white/[0.04] px-[14px] py-3 text-left transition-colors hover:bg-white/[0.08]"
      >
        <span className="relative flex size-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-gradient-to-br from-cyan-400/30 to-emerald-400/30 text-[12px] font-bold">
          {initials}
          <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-black bg-emerald-400" />
        </span>
        <span className="flex min-w-0 flex-col gap-px">
          <span className="truncate text-[13px] font-bold">{name}</span>
          <span className="text-[11px] text-gray-500">Plano Pro</span>
        </span>
        <ChevronRight
          size={14}
          className="ml-auto -rotate-90 text-gray-500"
          aria-hidden
        />
      </button>

      {open && (
        <div
          role="menu"
          className="pop !top-auto !right-0 !left-0 !w-auto bottom-[calc(100%+8px)]"
        >
          <button
            type="button"
            role="menuitem"
            onClick={signOut}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-300 transition-colors hover:bg-white/5 hover:text-white"
          >
            <LogOut size={16} aria-hidden />
            Sair da conta
          </button>
        </div>
      )}
    </div>
  );
}
