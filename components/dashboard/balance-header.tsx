"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { CountUp } from "@/components/count-up";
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
        <span className="h-eyebrow !text-[12px]">Saldo total</span>
        <CountUp
          value={total}
          format="signed"
          className={`font-geist tnum text-[44px] leading-none font-light tracking-[-0.03em] ${
            total < 0 ? "text-rose-400" : "cb-gradient-text"
          }`}
        />
        <span className="text-[13px] text-gray-400">
          {scope} · resultado do período{" "}
          <b
            className={`font-semibold ${
              monthResult < 0 ? "text-rose-400" : "text-emerald-400"
            }`}
          >
            {monthResult < 0 ? "−" : "+"} {formatBRL(Math.abs(monthResult))}
          </b>
        </span>
      </div>

      <div className="flex items-center gap-4">
        <Link
          href="/transactions"
          className="group link flex items-center gap-1.5"
        >
          Ver todas transações
          <ArrowRight
            size={15}
            aria-hidden
            className="transition-transform duration-500 group-hover:translate-x-1"
          />
        </Link>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          data-ripple
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={16} aria-hidden />
          Nova conta
        </button>
      </div>

      {modalOpen && <AccountFormModal onClose={() => setModalOpen(false)} />}
    </header>
  );
}
