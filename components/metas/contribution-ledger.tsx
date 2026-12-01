"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PencilIcon, Trash2Icon } from "lucide-react";
import { toast } from "@/components/ui/toast";
import type { Account } from "@/lib/api/accounts";
import type { GoalDetail } from "@/lib/goals";
import type { TransactionRow } from "@/lib/api/transactions";
import { formatBRL, formatDate, toIsoDate } from "@/lib/format";

/** How long the status line and the undo offer stay on screen. */
const STATUS_TIMEOUT_MS = 7000;

/**
 * A contribution is an EXPENSE in the GOALS category: the money really left the
 * chosen account, so the account balance follows it. The form only asks for
 * Valor + Conta, so everything else is filled in here — including the method,
 * which is GOAL_TRANSFER because setting money aside is an internal move rather
 * than a payment made with any particular instrument.
 */
function contributionBody(goal: GoalDetail, amount: number, accountId: string) {
  return {
    accountId,
    goalId: goal.id,
    name: `Aporte · ${goal.name}`,
    type: "EXPENSE" as const,
    amount: String(amount),
    category: "GOALS" as const,
    paymentMethod: "GOAL_TRANSFER" as const,
    date: toIsoDate(new Date()),
  };
}

type Removed = { entry: TransactionRow; index: number };

function FormPanel({
  title,
  accounts,
  amount,
  accountId,
  saving,
  accent,
  onAmount,
  onAccount,
  onSave,
  onCancel,
}: {
  title?: string;
  accounts: Account[];
  amount: string;
  accountId: string;
  saving: boolean;
  accent: boolean;
  onAmount: (value: string) => void;
  onAccount: (value: string) => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  const fieldClass = "f-input !py-[10px]";

  return (
    <div
      className={`ww-rise flex flex-col gap-3 rounded-[14px] border p-3.5 ${
        accent
          ? "border-[color:var(--acc)]/50 bg-white/[0.03]"
          : "border-white/10 bg-white/[0.02]"
      }`}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          onSave();
        }
        if (event.key === "Escape") {
          event.preventDefault();
          onCancel();
        }
      }}
    >
      {title && (
        <span className="text-[12px] font-bold text-gray-300">{title}</span>
      )}

      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] font-semibold text-gray-400">Valor</label>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[13px] text-gray-400">
            R$
          </span>
          <input
            autoFocus
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            value={amount}
            onChange={(event) =>
              onAmount(event.target.value.replace(/[^0-9,.]/g, ""))
            }
            className={`${fieldClass} tnum !pl-10`}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] font-semibold text-gray-400">Conta</label>
        <select
          value={accountId}
          onChange={(event) => onAccount(event.target.value)}
          className={fieldClass}
        >
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          disabled={saving}
          onClick={onSave}
          className="btn-sm pri flex-1"
        >
          {saving ? "Salvando..." : "Salvar"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="btn-sm sec"
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}

export function ContributionLedger({
  goal,
  accounts,
}: {
  goal: GoalDetail;
  accounts: Account[];
}) {
  const router = useRouter();
  const entries = goal.contributions;
  const defaultAccount = accounts[0]?.id ?? "";

  const [adding, setAdding] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [accountId, setAccountId] = useState(defaultAccount);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [removed, setRemoved] = useState<Removed | null>(null);

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => clearTimeout(timer.current ?? undefined), []);

  function flash(message: string, undo: Removed | null = null) {
    clearTimeout(timer.current ?? undefined);
    setStatus(message);
    setRemoved(undo);
    timer.current = setTimeout(() => {
      setStatus(null);
      setRemoved(null);
    }, STATUS_TIMEOUT_MS);
  }

  function closeForms() {
    setAdding(false);
    setEditId(null);
    setAmount("");
  }

  async function send(url: string, init: RequestInit) {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}${url}`,
      // The session cookie lives on the API's origin.
      { credentials: "include", ...init },
    );

    if (!response.ok) throw new Error(String(response.status));
  }

  async function save() {
    const value = Number(amount.replace(",", "."));

    // A blank or zero value does nothing on add, and cancels on edit.
    if (!Number.isFinite(value) || value <= 0) {
      if (editId) closeForms();
      return;
    }

    setSaving(true);

    try {
      const body = JSON.stringify(contributionBody(goal, value, accountId));

      if (editId) {
        await send(`/api/transactions/${editId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body,
        });
      } else {
        await send("/api/transactions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
        });
      }

      closeForms();
      flash(
        editId
          ? "Contribuição atualizada."
          : `${formatBRL(value)} adicionados à meta.`,
      );
      // Refetch rather than patch: the balance, the drift, the status and the
      // list headline are all derived from this ledger.
      router.refresh();
    } catch {
      toast.add({
        type: "error",
        title: "Não foi possível salvar a contribuição",
        description: "Tente novamente.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function remove(entry: TransactionRow, index: number) {
    try {
      await send(`/api/transactions/${entry.id}`, { method: "DELETE" });
      flash(
        `${formatBRL(Number(entry.amount))} de ${formatDate(entry.date)} removidos.`,
        { entry, index },
      );
      router.refresh();
    } catch {
      toast.add({ type: "error", title: "Não foi possível remover" });
    }
  }

  async function undo() {
    if (!removed) return;

    try {
      await send("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...contributionBody(
            goal,
            Number(removed.entry.amount),
            removed.entry.accountId,
          ),
          // Restore the original date so it lands back in the same position.
          date: removed.entry.date.slice(0, 10),
        }),
      });

      flash("Contribuição restaurada.");
      router.refresh();
    } catch {
      toast.add({ type: "error", title: "Não foi possível restaurar" });
    }
  }

  const total = entries.reduce((sum, entry) => sum + Number(entry.amount), 0);
  const accountNames = new Map(accounts.map((a) => [a.id, a.name]));

  return (
    <section className="card flex flex-col gap-3.5 p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-geist text-[15px] font-semibold">Contribuições</h3>
        <span className="text-[12px] text-gray-500">
          {entries.length} {entries.length === 1 ? "lançamento" : "lançamentos"}
        </span>
      </div>

      {adding ? (
        <FormPanel
          accounts={accounts}
          amount={amount}
          accountId={accountId}
          saving={saving}
          accent={false}
          onAmount={setAmount}
          onAccount={setAccountId}
          onSave={save}
          onCancel={closeForms}
        />
      ) : (
        <button
          type="button"
          onClick={() => {
            setAdding(true);
            setEditId(null);
            setAmount("");
            setAccountId(defaultAccount);
          }}
          disabled={accounts.length === 0}
          title={
            accounts.length === 0
              ? "Cadastre uma conta antes de registrar contribuições"
              : undefined
          }
          data-ripple
          className="btn-primary flex h-10 w-full items-center justify-center gap-2 !py-0 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            aria-hidden
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          Adicionar contribuição
        </button>
      )}

      {status && !removed && (
        <p className="ww-rise cb-acc flex items-center gap-2 text-[12px] font-semibold">
          <svg
            viewBox="0 0 24 24"
            className="size-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M4 12.5l5.5 5.5L20 7" />
          </svg>
          {status}
        </p>
      )}

      {removed && (
        <div className="ww-rise flex items-center justify-between gap-3 rounded-[11px] border border-white/10 bg-white/[0.04] px-3 py-2.5">
          <span className="flex items-center gap-2 text-[12px] text-gray-300">
            <svg
              viewBox="0 0 24 24"
              className="size-3.5 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M4 9h11a5 5 0 010 10h-2M4 9l4-4M4 9l4 4" />
            </svg>
            {status}
          </span>
          <button
            type="button"
            onClick={undo}
            className="link shrink-0 !text-[12px]"
          >
            Desfazer
          </button>
        </div>
      )}

      {entries.length === 0 ? (
        <p className="py-3 text-[12px] leading-[1.6] text-gray-400">
          Nenhuma contribuição registrada. O primeiro aporte define o ritmo desta
          meta.
        </p>
      ) : (
        <ul className="flex flex-col">
          {entries.map((entry, index) => {
            if (editId === entry.id) {
              return (
                <li key={entry.id} className="border-t border-white/[0.07] py-2">
                  <FormPanel
                    title={`Editar contribuição de ${formatDate(entry.date)}`}
                    accounts={accounts}
                    amount={amount}
                    accountId={accountId}
                    saving={saving}
                    accent
                    onAmount={setAmount}
                    onAccount={setAccountId}
                    onSave={save}
                    onCancel={closeForms}
                  />
                </li>
              );
            }

            // Only one row is editable at a time; the rest lock while it is open.
            const locked = editId !== null;

            return (
              <li
                key={entry.id}
                className="led-row"
              >
                <span className="text-[12px] font-bold text-gray-500">
                  {formatDate(entry.date).slice(0, 5)}
                </span>
                <span className="truncate text-[12px] text-gray-400">
                  {accountNames.get(entry.accountId) ?? "Conta removida"}
                </span>
                <span className="flex items-center gap-1">
                  <span className="cb-acc tnum mr-1 text-[13px] font-extrabold">
                    + {formatBRL(Number(entry.amount))}
                  </span>

                  {/* Same affordance as the transactions table: 26px ghost
                      buttons, muted until hover, destructive one turning neg. */}
                  <button
                    type="button"
                    aria-label={`Editar contribuição de ${formatDate(entry.date)}`}
                    title="Editar"
                    disabled={locked}
                    onClick={() => {
                      setEditId(entry.id);
                      setAdding(false);
                      setAmount(entry.amount.replace(".", ","));
                      setAccountId(entry.accountId);
                    }}
                    className="icon-btn disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <PencilIcon className="size-[14px]" aria-hidden />
                  </button>

                  <button
                    type="button"
                    aria-label={`Excluir contribuição de ${formatDate(entry.date)}`}
                    title="Excluir"
                    disabled={locked}
                    onClick={() => remove(entry, index)}
                    className="icon-btn danger disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Trash2Icon className="size-[14px]" aria-hidden />
                  </button>
                </span>
              </li>
            );
          })}
        </ul>
      )}

      <div className="flex items-center justify-between border-t border-white/10 pt-3">
        <span className="text-[10px] font-bold tracking-[0.08em] text-gray-500 uppercase">
          Total contribuído
        </span>
        <span className="tnum text-[14px] font-extrabold">
          {formatBRL(total)}
        </span>
      </div>
    </section>
  );
}
