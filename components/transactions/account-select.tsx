"use client";

import { useEffect, useRef, useState } from "react";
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
    <div className="relative flex flex-col gap-1.5" ref={containerRef}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={`flex min-w-[214px] cursor-pointer items-center gap-3 rounded-[12px] border bg-ww-card px-[14px] py-[9px] text-left text-ww-text hover:border-ww-border-hover ${
          open ? "border-ww-border-hover" : "border-ww-border"
        }`}
      >
        <div className="flex size-[26px] shrink-0 items-center justify-center rounded-lg bg-ww-subtle text-[10px] font-extrabold text-ww-accent-ink">
          {current.key === ALL ? "TD" : initials(current.label)}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-px">
          <div className="truncate text-[13px] font-bold">{current.label}</div>
          <div className="truncate text-[11px] text-ww-muted">
            {current.detail}
          </div>
        </div>
        <div aria-hidden className="text-[10px] text-ww-muted">
          ▾
        </div>
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute top-[calc(100%+6px)] left-0 z-20 flex w-full flex-col gap-0.5 rounded-[12px] border border-ww-border bg-ww-card p-1.5"
          style={{ boxShadow: "0 18px 40px var(--ww-shadow)" }}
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
                className={`flex cursor-pointer items-center gap-2.5 rounded-[9px] px-[11px] py-[9px] text-left hover:bg-ww-subtle ${
                  isSelected ? "bg-ww-subtle" : ""
                }`}
              >
                <div className="flex min-w-0 flex-1 flex-col gap-px">
                  <div className="truncate text-[13px] font-bold text-ww-text">
                    {option.label}
                  </div>
                  <div className="truncate text-[11px] text-ww-muted">
                    {option.detail}
                  </div>
                </div>
                <div aria-hidden className="text-[12px] text-ww-accent-ink">
                  {isSelected ? "●" : ""}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
