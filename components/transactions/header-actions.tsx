"use client";

import { useState } from "react";
import { AccountSelect } from "./account-select";
import { TransactionFormModal } from "./transaction-form-modal";
import type { AccountSummary } from "@/lib/api/transactions";

export function HeaderActions({
  accounts,
  selectedAccount,
}: {
  accounts: AccountSummary[];
  selectedAccount: string | null;
}) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="flex items-center gap-2.5">
      <AccountSelect accounts={accounts} selected={selectedAccount} />

      {/* Export is intentionally inert for now (tasks/task1.md). */}
      <button
        type="button"
        className="cursor-pointer rounded-[12px] border border-ww-border bg-ww-card px-[18px] py-3 text-[14px] font-bold text-ww-text hover:border-ww-border-hover"
      >
        Exportar CSV
      </button>

      <button
        type="button"
        disabled={accounts.length === 0}
        onClick={() => setModalOpen(true)}
        title={
          accounts.length === 0
            ? "Cadastre uma conta antes de lançar transações"
            : undefined
        }
        className="cursor-pointer rounded-[12px] bg-ww-accent px-[18px] py-3 text-[14px] font-bold text-ww-on-accent hover:bg-ww-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
      >
        Nova transação
      </button>

      {modalOpen && (
        <TransactionFormModal
          accounts={accounts}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}
