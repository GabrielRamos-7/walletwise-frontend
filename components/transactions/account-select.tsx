"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { AccountSummary } from "@/lib/api/transactions";
import { accountTypeLabels } from "@/lib/labels";

const ALL = "__all__";

function initials(label: string) {
  return label
    .split(" ")
    .filter((word) => word.length > 2)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

/**
 * The API filters by account *name*, not id, so that is what goes in the URL.
 * Two accounts sharing a name would be indistinguishable to the filter.
 */
export function AccountSelect({
  accounts,
  selected,
}: {
  accounts: AccountSummary[];
  selected: string | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDocumentClick(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("click", onDocumentClick, true);
    return () => document.removeEventListener("click", onDocumentClick, true);
  }, [open]);

  const options = [
    { key: ALL, label: "Todas as contas", detail: "Consolidado" },
    ...accounts.map((account) => ({
      key: account.name,
      label: account.name,
      detail: account.institution ?? accountTypeLabels[account.type] ?? "Conta",
    })),
  ];

  const current = options.find((option) => option.key === selected) ?? options[0];

  function select(key: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (key === ALL) params.delete("account");
    else params.set("account", key);
    setOpen(false);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex h-[46px] items-center gap-2.5 rounded-[14px] border border-white/10 bg-white/[0.04] pr-3 pl-2.5 text-left transition-colors hover:border-white/30"
      >
        <span className="flex size-7 items-center justify-center rounded-lg border border-white/10 bg-gradient-to-br from-cyan-400/30 to-emerald-400/30 text-[10px] font-extrabold">
          {current.key === ALL ? "∑" : initials(current.label)}
        </span>
        <span className="flex flex-col leading-tight">
          <span className="text-[13px] font-bold">{current.label}</span>
          <span className="text-[10px] text-gray-500">{current.detail}</span>
        </span>
        <ChevronDown size={15} aria-hidden className="ml-2 text-gray-500" />
      </button>

      {open && (
        <div
          role="listbox"
          className="pop !w-[260px] !p-2"
        >
          {options.map((option) => {
            const isSelected = option.key === current.key;
            return (
              <button
                key={option.key}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => select(option.key)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-white/[0.07] ${
                  isSelected ? "bg-white/[0.06]" : ""
                }`}
              >
                <span className="flex flex-col leading-tight">
                  <span className="text-[13px] font-bold">{option.label}</span>
                  <span className="text-[10px] text-gray-500">
                    {option.detail}
                  </span>
                </span>
                {isSelected && (
                  <Check size={15} aria-hidden className="cb-acc" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
