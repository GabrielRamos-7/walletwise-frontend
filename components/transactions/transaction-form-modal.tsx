"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { SingleDateCalendar } from "./calendar";
import { toast } from "@/components/ui/toast";
import type { AccountSummary, TransactionRow } from "@/lib/api/transactions";
import { formatDate, toIsoDate } from "@/lib/format";
import {
  categoryLabels,
  paymentMethodLabels,
  transactionTypeLabels,
  PAYMENT_METHODS,
  TRANSACTION_CATEGORIES,
  TRANSACTION_TYPES,
  type PaymentMethod,
  type TransactionCategory,
  type TransactionType,
} from "@/lib/labels";

const POPOVER_HEIGHT = 300;
const POPOVER_WIDTH = 260;

/**
 * One form for both creating and editing. Passing a `transaction` switches it
 * to edit mode: the fields prefill from that row and submit PUTs to its id
 * instead of POSTing a new one.
 */
export function TransactionFormModal({
  accounts,
  transaction,
  onClose,
}: {
  accounts: AccountSummary[];
  transaction?: TransactionRow;
  onClose: () => void;
}) {
  const router = useRouter();
  const dateButtonRef = useRef<HTMLButtonElement>(null);
  const isEdit = transaction !== undefined;

  const [name, setName] = useState(transaction?.name ?? "");
  const [type, setType] = useState<TransactionType>(
    transaction?.type ?? "EXPENSE",
  );
  const [accountId, setAccountId] = useState(
    transaction?.accountId ?? accounts[0]?.id ?? "",
  );
  const [category, setCategory] = useState<TransactionCategory>(
    transaction?.category ?? "OTHER",
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    transaction?.paymentMethod ?? "PIX",
  );
  // Shown in pt-BR decimal form; parsed back on submit.
  const [amount, setAmount] = useState(
    transaction ? transaction.amount.replace(".", ",") : "",
  );
  const [date, setDate] = useState(
    transaction ? transaction.date.slice(0, 10) : toIsoDate(new Date()),
  );
  const [calOpen, setCalOpen] = useState(false);
  const [calPosition, setCalPosition] = useState({ top: 0, left: 0 });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const numericAmount = Number(amount.replace(",", "."));
  const canSubmit =
    name.trim() !== "" &&
    Number.isFinite(numericAmount) &&
    numericAmount > 0 &&
    date !== "" &&
    accountId !== "";

  /**
   * The popover is `position: fixed` and measured from the trigger, flipping up
   * when it would overflow the viewport — the modal is its own scroll container,
   * so an absolutely positioned popover would be clipped by it.
   */
  function toggleCalendar() {
    if (calOpen) {
      setCalOpen(false);
      return;
    }
    const rect = dateButtonRef.current?.getBoundingClientRect();
    if (rect) {
      const openUp = rect.bottom + 6 + POPOVER_HEIGHT > window.innerHeight;
      setCalPosition({
        top: openUp
          ? Math.max(8, rect.top - 6 - POPOVER_HEIGHT)
          : rect.bottom + 6,
        left: Math.max(8, rect.right - POPOVER_WIDTH),
      });
    }
    setCalOpen(true);
  }

  async function submit() {
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/transactions${isEdit ? `/${transaction.id}` : ""}`,
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          // The session cookie lives on the API's origin.
          credentials: "include",
          body: JSON.stringify({
            accountId,
            name: name.trim(),
            type,
            amount: String(numericAmount),
            category,
            paymentMethod,
            date,
          }),
        },
      );

      if (!response.ok) throw new Error(String(response.status));

      onClose();
      toast.add({
        type: "success",
        title: isEdit ? "Transação atualizada" : "Transação criada",
        description: name.trim(),
      });
      // Re-run the server query rather than splicing the row in locally, so the
      // summary and the deltas stay consistent with the table.
      router.refresh();
    } catch {
      setError("Não foi possível salvar a transação. Tente novamente.");
      setSubmitting(false);
    }
  }

  const fieldClass =
    "w-full box-border rounded-[12px] border border-ww-border bg-ww-subtle px-[14px] py-3 text-[14px] text-ww-text focus:border-ww-accent focus:outline-none";
  const labelClass = "text-[12px] font-semibold text-ww-text-2";

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-40 flex items-center justify-center p-6"
      style={{ background: "var(--ww-shadow)" }}
    >
      <div
        role="dialog"
        aria-label={isEdit ? "Editar transação" : "Nova transação"}
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[88vh] w-full max-w-[420px] flex-col gap-5 overflow-y-auto rounded-2xl border border-ww-border bg-ww-card p-[26px]"
        style={{ boxShadow: "0 24px 60px var(--ww-shadow)" }}
      >
        <div className="flex items-center justify-between">
          <div className="text-[18px] font-extrabold text-ww-text">
            {isEdit ? "Editar transação" : "Nova transação"}
          </div>
          <button
            type="button"
            aria-label="Fechar"
            onClick={onClose}
            className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-[15px] text-ww-muted hover:bg-ww-subtle hover:text-ww-text"
          >
            ✕
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="ntx-desc" className={labelClass}>
            Descrição
          </label>
          <input
            id="ntx-desc"
            type="text"
            placeholder="Ex: Mercado Vila Solar"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={fieldClass}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className={labelClass}>Tipo</span>
          <div className="flex gap-1.5 rounded-[12px] border border-ww-border bg-ww-subtle p-1">
            {TRANSACTION_TYPES.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={option === type}
                onClick={() => setType(option)}
                className={`h-[34px] flex-1 cursor-pointer rounded-[9px] text-[12px] font-bold ${
                  option === type
                    ? "bg-ww-accent text-ww-on-accent"
                    : "bg-transparent text-ww-muted"
                }`}
              >
                {transactionTypeLabels[option]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="ntx-account" className={labelClass}>
            Conta
          </label>
          <select
            id="ntx-account"
            value={accountId}
            onChange={(event) => setAccountId(event.target.value)}
            className={fieldClass}
          >
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ntx-cat" className={labelClass}>
              Categoria
            </label>
            <select
              id="ntx-cat"
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as TransactionCategory)
              }
              className={fieldClass}
            >
              {TRANSACTION_CATEGORIES.map((option) => (
                <option key={option} value={option}>
                  {categoryLabels[option]}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ntx-method" className={labelClass}>
              Método
            </label>
            <select
              id="ntx-method"
              value={paymentMethod}
              onChange={(event) =>
                setPaymentMethod(event.target.value as PaymentMethod)
              }
              className={fieldClass}
            >
              {PAYMENT_METHODS.map((option) => (
                <option key={option} value={option}>
                  {paymentMethodLabels[option]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ntx-val" className={labelClass}>
              Valor
            </label>
            <div className="relative">
              <span className="absolute top-1/2 left-[14px] -translate-y-1/2 text-[14px] text-ww-muted">
                R$
              </span>
              <input
                id="ntx-val"
                type="text"
                inputMode="decimal"
                placeholder="0,00"
                value={amount}
                onChange={(event) =>
                  setAmount(event.target.value.replace(/[^0-9,.]/g, ""))
                }
                className={`${fieldClass} pl-10 tabular-nums`}
              />
            </div>
          </div>
          <div className="relative flex flex-col gap-1.5">
            <span className={labelClass}>Data</span>
            <button
              ref={dateButtonRef}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={calOpen}
              onClick={toggleCalendar}
              className="box-border flex h-11 w-full cursor-pointer items-center justify-between rounded-[12px] border border-ww-border bg-ww-subtle px-[14px] text-left text-[14px] font-semibold text-ww-text"
            >
              <span>{date ? formatDate(date) : "Selecionar data"}</span>
              <span aria-hidden className="text-[12px] text-ww-muted">
                ▾
              </span>
            </button>
            {calOpen && (
              <SingleDateCalendar
                value={date}
                onPick={(iso) => {
                  setDate(iso);
                  setCalOpen(false);
                }}
                style={calPosition}
              />
            )}
          </div>
        </div>

        {error && (
          <p role="alert" className="text-[13px] text-ww-neg">
            {error}
          </p>
        )}

        <div className="mt-1.5 flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 cursor-pointer rounded-[12px] border border-ww-border bg-transparent p-[13px] text-[14px] font-bold text-ww-text-2 hover:border-ww-border-hover"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!canSubmit || submitting}
            onClick={submit}
            className={
              canSubmit && !submitting
                ? "flex-1 cursor-pointer rounded-[12px] bg-ww-accent p-[13px] text-[14px] font-extrabold text-ww-on-accent"
                : "flex-1 cursor-not-allowed rounded-[12px] bg-ww-subtle p-[13px] text-[14px] font-extrabold text-ww-disabled"
            }
          >
            {submitting
              ? "Salvando..."
              : isEdit
                ? "Salvar alterações"
                : "Adicionar transação"}
          </button>
        </div>
      </div>
    </div>
  );
}
