"use client";

import Link from "next/link";
import { useState } from "react";
import { AccountFormModal } from "./account-form-modal";
import type { DashboardAccount } from "@/lib/api/dashboard";
import { formatBRL } from "@/lib/format";
import { accountTypeLabels } from "@/lib/labels";

export function BalanceHeader({
  accounts,
  selectedAccountId,
  monthResult,
}: {
  accounts: DashboardAccount[];
  selectedAccountId: string | null;
  monthResult: number;
}) {
  const [modalOpen, setModalOpen] = useState(false);

  const selected = accounts.find((account) => account.id === selectedAccountId);

  // The headline follows the scope: one account's balance when filtered,
  // everything added up otherwise.
  const total = (selected ? [selected] : accounts).reduce(
    (sum, account) => sum + Number(account.balance),
    0,
  );

  const scope = selected
    ? `${selected.name} · ${accountTypeLabels[selected.type] ?? selected.type}`
    : `Todas as contas · ${accounts.length}`;

  return (
    <header className="flex flex-wrap items-end justify-between gap-6">
      <div className="flex flex-col gap-2">
        <span className="text-[12px] font-bold tracking-[0.12em] text-ww-muted uppercase">
          Saldo total
        </span>
        <span
          className={`text-[40px] leading-none font-extrabold tracking-[-0.03em] tabular-nums ${
            total < 0 ? "text-ww-neg" : "text-ww-text"
          }`}
        >
          {total < 0 ? "− " : ""}
          {formatBRL(Math.abs(total))}
        </span>
        <span className="text-[13px] text-ww-muted">
          {scope} · resultado do período {monthResult < 0 ? "−" : "+"}{" "}
          {formatBRL(Math.abs(monthResult))}
        </span>
      </div>

      <div className="flex items-center gap-4">
        <Link
          href="/transactions"
          className="flex items-center gap-1.5 text-[13px] font-bold text-ww-link hover:text-ww-link-hover"
        >
          Ver todas transações
          <span aria-hidden className="text-[15px]">
            →
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="cursor-pointer rounded-[12px] bg-ww-accent px-5 py-3 text-[14px] font-bold text-ww-on-accent hover:bg-ww-accent-hover"
        >
          Nova conta
        </button>
      </div>

      {modalOpen && <AccountFormModal onClose={() => setModalOpen(false)} />}
    </header>
  );
}
