"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { SingleDateCalendar } from "./calendar";
import { ChevronDown } from "lucide-react";
import { ModalHeader, ModalShell } from "@/components/ui/modal-shell";
import { toast } from "@/components/ui/toast";
import type { AccountSummary, TransactionRow } from "@/lib/api/transactions";
import { formatDate, toIsoDate } from "@/lib/format";
import {
  categoryLabels,
  paymentMethodLabels,
  recurrenceFrequencyLabels,
  transactionTypeLabels,
  RECURRENCE_FREQUENCIES,
  RECURRENT_TYPE_FOR,
  SELECTABLE_PAYMENT_METHODS,
  SELECTABLE_TRANSACTION_CATEGORIES,
  TRANSACTION_TYPES,
  type PaymentMethod,
  type RecurrenceFrequency,
  type TransactionCategory,
  type TransactionType,
} from "@/lib/labels";

/** "Repete todo dia 13 do mês." / "Repete todo dia 13 de outubro." */
function recurrenceHint(iso: string, frequency: RecurrenceFrequency) {
  const [year, month, day] = iso.split("-").map(Number);
  if (frequency === "MONTHLY") return `Repete todo dia ${day} do mês.`;

  const monthName = new Date(year, month - 1, 1).toLocaleDateString("pt-BR", {
    month: "long",
  });
  return `Repete todo dia ${day} de ${monthName}.`;
}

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
  initialDate,
  onClose,
}: {
  accounts: AccountSummary[];
  transaction?: TransactionRow;
  /** Pre-fills the date of a new transaction, e.g. the calendar day it was
   *  opened from. Ignored when editing. */
  initialDate?: string;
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
  const [receivingAccountId, setReceivingAccountId] = useState(
    transaction?.receivingAccountId ?? "",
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
    transaction
      ? transaction.date.slice(0, 10)
      : (initialDate ?? toIsoDate(new Date())),
  );
  const [calOpen, setCalOpen] = useState(false);
  const [calPosition, setCalPosition] = useState({ top: 0, left: 0 });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isRecurrent, setIsRecurrent] = useState(false);
  const [frequency, setFrequency] = useState<RecurrenceFrequency>("MONTHLY");

  const isTransfer = type === "BANK_TRANSFER";
  // Only a new deposit or expense can repeat; editing works on one occurrence.
  // Derived rather than reset on type change, so switching away and back keeps
  // the choice.
  const recurrentType = isEdit ? undefined : RECURRENT_TYPE_FOR[type];
  const recurring = isRecurrent && recurrentType !== undefined;
  // Money cannot land where it left from, so the source is never on offer as a
  // destination.
  const destinations = accounts.filter((account) => account.id !== accountId);

  const numericAmount = Number(amount.replace(",", "."));
  const canSubmit =
    name.trim() !== "" &&
    Number.isFinite(numericAmount) &&
    numericAmount > 0 &&
    date !== "" &&
    accountId !== "" &&
    (!isTransfer || (receivingAccountId !== "" && receivingAccountId !== accountId));

  /** Changing the source can invalidate the destination, so it is re-picked. */
  function pickAccount(nextAccountId: string) {
    setAccountId(nextAccountId);
    if (receivingAccountId === nextAccountId) setReceivingAccountId("");
  }

  /**
   * A one-off transaction happened today or earlier; a recurrence starts today
   * or later. The shared date is pulled back to today whenever it falls on the
   * side the new mode forbids.
   */
  function toggleRecurrent(next: boolean) {
    setIsRecurrent(next);
    setCalOpen(false);
    const today = toIsoDate(new Date());
    if (next ? date < today : date > today) setDate(today);
  }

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

    // A recurrence is its own resource: the API stores the rule and generates
    // each occurrence (today's included) as an ordinary transaction.
    const request = recurring
      ? {
          url: "/api/recurrent-transactions",
          method: "POST",
          body: {
            accountId,
            name: name.trim(),
            type: recurrentType,
            amount: String(numericAmount),
            category,
            paymentMethod,
            frequency,
            startDate: date,
          },
        }
      : {
          url: `/api/transactions${isEdit ? `/${transaction.id}` : ""}`,
          method: isEdit ? "PUT" : "POST",
          body: {
            accountId,
            // The API rejects a destination on anything but a transfer.
            receivingAccountId: isTransfer ? receivingAccountId : null,
            name: name.trim(),
            type,
            amount: String(numericAmount),
            category: isTransfer ? "BANK_TRANSFER" : category,
            paymentMethod,
            date,
          },
        };

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}${request.url}`,
        {
          method: request.method,
          headers: { "Content-Type": "application/json" },
          // The session cookie lives on the API's origin.
          credentials: "include",
          body: JSON.stringify(request.body),
        },
      );

      if (!response.ok) throw new Error(String(response.status));

      onClose();
      toast.add({
        type: "success",
        title: recurring
          ? "Transação recorrente criada"
          : isEdit
            ? "Transação atualizada"
            : "Transação criada",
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

  const fieldClass = "f-input";
  const labelClass = "lbl";

  /**
   * One trigger and popover for both "Data" and "Data de pagamento": only one
   * is rendered at a time, so they can share the ref, the open state and the
   * date itself. The calendar's selectable half follows the mode.
   */
  const datePicker = (
    <>
      <button
        ref={dateButtonRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={calOpen}
        onClick={toggleCalendar}
        className="f-input flex items-center justify-between text-left"
      >
        <span>{date ? formatDate(date) : "Selecionar data"}</span>
        <ChevronDown size={15} aria-hidden className="text-gray-500" />
      </button>
      {calOpen && (
        <SingleDateCalendar
          value={date}
          disable={recurring ? "past" : "future"}
          onPick={(iso) => {
            setDate(iso);
            setCalOpen(false);
          }}
          style={calPosition}
        />
      )}
    </>
  );

  return (
    <ModalShell
      onClose={onClose}
      label={isEdit ? "Editar transação" : "Nova transação"}
      maxWidth={500}
    >
      <ModalHeader
        eyebrow={isEdit ? "Editar lançamento" : "Lançamento"}
        title={isEdit ? "Editar transação" : "Nova transação"}
        onClose={onClose}
      />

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
          <div className="seg !flex flex-wrap">
            {TRANSACTION_TYPES.map((option) => {
              // A transfer needs somewhere to send the money to.
              const unavailable =
                option === "BANK_TRANSFER" && accounts.length < 2;

              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={option === type}
                  disabled={unavailable}
                  title={
                    unavailable
                      ? "Cadastre uma segunda conta para transferir entre contas"
                      : undefined
                  }
                  onClick={() => setType(option)}
                  className="disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {transactionTypeLabels[option]}
                </button>
              );
            })}
          </div>
        </div>

        {recurrentType !== undefined && (
          <div className="flex flex-col gap-3 rounded-[14px] border border-white/[0.07] bg-white/[0.02] p-4">
            <label className="flex cursor-pointer items-center gap-2.5 text-[14px] font-bold">
              <input
                type="checkbox"
                checked={isRecurrent}
                onChange={(event) => toggleRecurrent(event.target.checked)}
                className="cb-check"
              />
              Transação recorrente
            </label>

            {recurring && (
              <>
                <div className="relative flex flex-col gap-1.5">
                  <span className={labelClass}>Data de pagamento</span>
                  {datePicker}
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className={labelClass}>Frequência</span>
                  <div className="seg">
                    {RECURRENCE_FREQUENCIES.map((option) => (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={option === frequency}
                        onClick={() => setFrequency(option)}
                      >
                        {recurrenceFrequencyLabels[option]}
                      </button>
                    ))}
                  </div>
                  <p className="text-[12px] text-gray-400">
                    {recurrenceHint(date, frequency)}
                  </p>
                </div>
              </>
            )}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label htmlFor="ntx-account" className={labelClass}>
            {isTransfer ? "Conta de origem" : "Conta"}
          </label>
          <select
            id="ntx-account"
            value={accountId}
            onChange={(event) => pickAccount(event.target.value)}
            className={fieldClass}
          >
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name}
              </option>
            ))}
          </select>
        </div>

        {isTransfer && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ntx-dest" className={labelClass}>
              Conta de destino
            </label>
            <select
              id="ntx-dest"
              value={receivingAccountId}
              onChange={(event) => setReceivingAccountId(event.target.value)}
              className={fieldClass}
            >
              <option value="">Selecionar conta</option>
              {destinations.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className={isTransfer ? "" : "grid grid-cols-2 gap-4 max-[520px]:grid-cols-1"}>
          {/* A transfer is its own category, so there is nothing to choose. */}
          {!isTransfer && (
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
                {SELECTABLE_TRANSACTION_CATEGORIES.map((option) => (
                  <option key={option} value={option}>
                    {categoryLabels[option]}
                  </option>
                ))}
              </select>
            </div>
          )}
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
              {SELECTABLE_PAYMENT_METHODS.map((option) => (
                <option key={option} value={option}>
                  {paymentMethodLabels[option]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={recurring ? "" : "grid grid-cols-2 gap-4 max-[520px]:grid-cols-1"}>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ntx-val" className={labelClass}>
              Valor
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-[14px] -translate-y-1/2 text-[14px] text-gray-500">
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
                className={`${fieldClass} tnum !pl-10`}
              />
            </div>
          </div>
          {/* A recurrence picks its date inside its own card below. */}
          {!recurring && (
            <div className="relative flex flex-col gap-1.5">
              <span className={labelClass}>Data</span>
              {datePicker}
            </div>
          )}
        </div>

        {error && (
          <p role="alert" className="text-[12px] text-rose-400">
            {error}
          </p>
        )}

      <div className="flex gap-3 pt-1">
        <button type="button" onClick={onClose} className="btn-ghost flex-1">
          Cancelar
        </button>
        <button
          type="button"
          disabled={!canSubmit || submitting}
          onClick={submit}
          data-ripple
          className="btn-primary flex-1 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting
            ? "Salvando..."
            : isEdit
              ? "Salvar alterações"
              : "Adicionar transação"}
        </button>
      </div>
    </ModalShell>
  );
}
