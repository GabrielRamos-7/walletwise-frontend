"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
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

      <button
        type="button"
        disabled={accounts.length === 0}
        onClick={() => setModalOpen(true)}
        title={
          accounts.length === 0
            ? "Cadastre uma conta antes de lançar transações"
            : undefined
        }
        data-ripple
        className="btn-primary flex !h-[46px] items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Plus size={16} aria-hidden />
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
