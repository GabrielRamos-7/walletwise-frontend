"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PencilIcon, Trash2Icon } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { AccountFormModal } from "./account-form-modal";
import { DeleteAccountDialog } from "./delete-account-dialog";
import { HelpTooltip } from "./help-tooltip";
import { useDashboardFilter } from "./use-dashboard-filter";
import type { DashboardAccount } from "@/lib/api/dashboard";
import type { DashboardFilter } from "@/lib/dashboard-filters";
import { formatBRL } from "@/lib/format";
import { accountTypeLabels } from "@/lib/labels";

export const ACCOUNT_HELP =
  "Uma conta pode representar seus gastos gerais ou uma conta específica, como um banco, cartão ou carteira.";

/** Stable per-account tint, so an avatar keeps its colour across reloads. */
function tint(id: string) {
  const index = [...id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 8;
  return `var(--chart-${index + 1})`;
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

export function AccountsCard({
  accounts,
  filter,
}: {
  accounts: DashboardAccount[];
  filter: DashboardFilter;
}) {
  const router = useRouter();
  const { update } = useDashboardFilter(filter);
  const [pendingDelete, setPendingDelete] = useState<DashboardAccount | null>(
    null,
  );
  const [editing, setEditing] = useState<DashboardAccount | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function confirmDelete() {
    if (!pendingDelete || deleting) return;
    setDeleting(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/accounts/${pendingDelete.id}`,
        { method: "DELETE", credentials: "include" },
      );

      if (!response.ok) throw new Error(String(response.status));

      // Dropping the selected account would leave the dashboard filtered to
      // something that no longer exists, so the scope falls back to "all".
      if (filter.accountId === pendingDelete.id) update({ accountId: null });

      toast.add({ type: "success", title: `${pendingDelete.name} excluída` });
      setPendingDelete(null);
      setDeleting(false);
      router.refresh();
    } catch {
      toast.add({
        type: "error",
        title: "Não foi possível excluir a conta",
        description: "Tente novamente.",
      });
      setDeleting(false);
    }
  }

  return (
    <section className="card">
      <header className="flex items-center justify-between px-5 pt-[18px] pb-3">
        <div className="flex items-center gap-2">
          <h2 className="font-geist text-[14px] font-semibold">Contas</h2>
          <HelpTooltip text={ACCOUNT_HELP} />
        </div>
        <span className="text-[12px] text-gray-500">
          {accounts.length} {accounts.length === 1 ? "conta" : "contas"}{" "}
          {accounts.length === 1 ? "conectada" : "conectadas"}
        </span>
      </header>

      <ul>
        {accounts.map((account) => {
          const selected = filter.accountId === account.id;
          const balance = Number(account.balance);

          return (
            <li
              key={account.id}
              className={`acc-row pr-3 pl-[14px] ${selected ? "sel" : ""}`}
            >
              {/* The row itself is the filter toggle: clicking the selected
                  account again clears the scope back to every account. */}
              <button
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  update({ accountId: selected ? null : account.id })
                }
                className="grid min-w-0 cursor-pointer grid-cols-[34px_1fr_auto] items-center gap-3.5 py-3.5 text-left"
              >
                <span
                  aria-hidden
                  className="flex size-[34px] items-center justify-center rounded-[10px] text-[12px] font-extrabold text-[#00110d] transition-transform duration-500 hover:scale-110"
                  style={{
                    background: tint(account.id),
                    boxShadow: `0 0 18px -4px ${tint(account.id)}`,
                  }}
                >
                  {initials(account.name)}
                </span>

                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="truncate text-[14px] font-bold">
                    {account.name}
                  </span>
                  <span className="truncate text-[11px] text-gray-500">
                    {accountTypeLabels[account.type] ?? account.type}
                    {account.institution ? ` · ${account.institution}` : ""}
                  </span>
                </span>

                <span
                  className={`font-geist tnum text-[17px] font-semibold ${
                    balance < 0 ? "text-rose-400" : ""
                  }`}
                >
                  {balance < 0 ? "− " : ""}
                  {formatBRL(Math.abs(balance))}
                </span>
              </button>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label={`Editar ${account.name}`}
                  title="Editar"
                  onClick={() => setEditing(account)}
                  className="icon-btn"
                >
                  <PencilIcon className="size-[14px]" aria-hidden />
                </button>

                <button
                  type="button"
                  aria-label={`Excluir ${account.name}`}
                  title="Excluir"
                  onClick={() => setPendingDelete(account)}
                  className="icon-btn danger"
                >
                  <Trash2Icon className="size-[14px]" aria-hidden />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {editing && (
        // Keyed by id so switching rows remounts the form with fresh defaults
        // instead of keeping the previous account's state.
        <AccountFormModal
          key={editing.id}
          account={editing}
          onClose={() => setEditing(null)}
        />
      )}

      {pendingDelete && (
        <DeleteAccountDialog
          name={pendingDelete.name}
          pending={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </section>
  );
}
