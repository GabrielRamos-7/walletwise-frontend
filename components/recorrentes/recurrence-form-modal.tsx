"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";
import type { Account } from "@/lib/api/accounts";
import { toIsoDate } from "@/lib/format";
import {
  categoryLabels,
  paymentMethodLabels,
  recurrenceFrequencyLabels,
  recurrentTypeLabels,
  RECURRENCE_FREQUENCIES,
  RECURRENT_TYPES,
  SELECTABLE_PAYMENT_METHODS,
  SELECTABLE_TRANSACTION_CATEGORIES,
  type PaymentMethod,
  type RecurrenceFrequency,
  type RecurrentType,
  type TransactionCategory,
} from "@/lib/labels";
import {
  longMonthName,
  monthOf,
  nextStartDate,
  type RecurrentTransaction,
} from "@/lib/recurrences";
import { useEscape } from "@/components/ui/use-escape";

const DAYS = Array.from({ length: 31 }, (_, index) => index + 1);
const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1);

function hint(frequency: RecurrenceFrequency, day: number, month: number) {
  const base =
    frequency === "MONTHLY"
      ? `Repete todo dia ${day} do mês.`
      : `Repete todo ano em ${day} de ${longMonthName(month)}.`;
  return day > 28 ? `${base} Em meses mais curtos, cai no último dia.` : base;
}

/**
 * Nova / Editar recorrência. The design picks a day (and, for an annual rule,
 * a month) rather than a date; the startDate the API wants is derived from
 * them on submit. Conta and Método are not in the design, but every rule
 * debits or credits an account, so they are asked for here.
 */
export function RecurrenceFormModal({
  accounts,
  rule,
  initialDate,
  onClose,
}: {
  accounts: Account[];
  rule?: RecurrentTransaction;
  /** A "YYYY-MM-DD" whose day (and month) a new rule starts on, e.g. the
   *  calendar day it was opened from. Ignored when editing. */
  initialDate?: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const isEdit = rule !== undefined;
  const todayIso = toIsoDate(new Date());

  const [name, setName] = useState(rule?.name ?? "");
  const [type, setType] = useState<RecurrentType>(
    rule?.type ?? "RECURRENT_EXPENSE",
  );
  const [accountId, setAccountId] = useState(
    rule?.accountId ?? accounts[0]?.id ?? "",
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    rule?.paymentMethod ?? "PIX",
  );
  // Shown in pt-BR decimal form; parsed back on submit.
  const [amount, setAmount] = useState(rule ? rule.amount.replace(".", ",") : "");
  const [category, setCategory] = useState<TransactionCategory>(
    rule?.category ?? "HOUSING",
  );
  const [frequency, setFrequency] = useState<RecurrenceFrequency>(
    rule?.frequency ?? "MONTHLY",
  );
  const seed = initialDate ?? todayIso;
  const [month, setMonth] = useState(
    rule ? monthOf(rule.startDate) : monthOf(seed),
  );
  const [day, setDay] = useState(rule?.dayOfMonth ?? Number(seed.slice(8, 10)));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEscape(onClose);

  const numericAmount = Number(amount.replace(",", "."));
  const canSubmit =
    name.trim() !== "" &&
    Number.isFinite(numericAmount) &&
    numericAmount > 0 &&
    accountId !== "";

  /**
   * An edit that leaves the schedule alone keeps its original start, so the
   * occurrence count and the annual month do not shift under it. Anything else
   * starts at the next matching date from today.
   */
  function startDateFor() {
    const unchanged =
      rule &&
      rule.frequency === frequency &&
      rule.dayOfMonth === day &&
      (frequency === "MONTHLY" || monthOf(rule.startDate) === month);

    return unchanged
      ? rule.startDate.slice(0, 10)
      : nextStartDate(frequency, day, month, todayIso);
  }

  async function submit() {
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/recurrent-transactions${isEdit ? `/${rule.id}` : ""}`,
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
            frequency,
            startDate: startDateFor(),
            dayOfMonth: day,
          }),
        },
      );

      if (!response.ok) throw new Error(String(response.status));

      onClose();
      toast.add({
        type: "success",
        title: isEdit ? "Recorrência atualizada" : "Recorrência criada",
        description: name.trim(),
      });
      router.refresh();
    } catch {
      setError("Não foi possível salvar a recorrência. Tente novamente.");
      setSubmitting(false);
    }
  }

  const fieldClass =
    "w-full box-border rounded-[12px] border border-ww-border bg-ww-subtle px-[14px] py-3 text-[14px] text-ww-text focus:border-ww-accent focus:outline-none";
  const labelClass = "text-[12px] font-semibold text-ww-text-2";
  const segment = (selected: boolean) =>
    `h-[34px] flex-1 cursor-pointer rounded-[9px] px-2 text-[12px] font-bold ${
      selected ? "bg-ww-accent text-ww-on-accent" : "bg-transparent text-ww-muted"
    }`;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-40 flex items-center justify-center p-6"
      style={{ background: "var(--ww-shadow)" }}
    >
      <div
        role="dialog"
        aria-label={isEdit ? "Editar recorrência" : "Nova recorrência"}
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[88vh] w-full max-w-[420px] flex-col gap-4 overflow-y-auto rounded-[18px] border border-ww-border bg-ww-card p-6"
        style={{ boxShadow: "0 24px 60px var(--ww-shadow)" }}
      >
        <div className="flex items-center justify-between">
          <div className="text-[18px] font-extrabold text-ww-text">
            {isEdit ? "Editar recorrência" : "Nova recorrência"}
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
          <label htmlFor="rec-desc" className={labelClass}>
            Descrição
          </label>
          <input
            id="rec-desc"
            type="text"
            placeholder="Ex: Aluguel"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={fieldClass}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className={labelClass}>Tipo</span>
          <div className="flex gap-1.5 rounded-[12px] border border-ww-border bg-ww-subtle p-1">
            {RECURRENT_TYPES.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={option === type}
                onClick={() => setType(option)}
                className={segment(option === type)}
              >
                {recurrentTypeLabels[option]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="rec-account" className={labelClass}>
              Conta
            </label>
            {accounts.length === 0 ? (
              <span className="py-3 text-[13px] text-ww-muted">
                Cadastre uma conta primeiro.
              </span>
            ) : (
              <select
                id="rec-account"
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
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="rec-method" className={labelClass}>
              Método
            </label>
            <select
              id="rec-method"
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

        <div className="grid grid-cols-2 gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="rec-val" className={labelClass}>
              Valor
            </label>
            <div className="relative">
              <span className="absolute top-1/2 left-[14px] -translate-y-1/2 text-[14px] text-ww-muted">
                R$
              </span>
              <input
                id="rec-val"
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
          <div className="flex flex-col gap-1.5">
            <label htmlFor="rec-cat" className={labelClass}>
              Categoria
            </label>
            <select
              id="rec-cat"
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
        </div>

        <div className="flex flex-col gap-1.5">
          <span className={labelClass}>Frequência</span>
          <div className="flex gap-1.5 rounded-[12px] border border-ww-border bg-ww-subtle p-1">
            {RECURRENCE_FREQUENCIES.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={option === frequency}
                onClick={() => setFrequency(option)}
                className={`${segment(option === frequency)} text-[13px]`}
              >
                {recurrenceFrequencyLabels[option]}
              </button>
            ))}
          </div>
        </div>

        {frequency === "ANNUALLY" && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="rec-month" className={labelClass}>
              Mês do pagamento
            </label>
            <select
              id="rec-month"
              value={month}
              onChange={(event) => setMonth(Number(event.target.value))}
              className={`${fieldClass} capitalize`}
            >
              {MONTHS.map((option) => (
                <option key={option} value={option}>
                  {longMonthName(option)}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <span className={labelClass}>Dia do pagamento</span>
          <div className="grid grid-cols-7 gap-[3px] rounded-[12px] border border-ww-border bg-ww-subtle p-2">
            {DAYS.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={option === day}
                onClick={() => setDay(option)}
                className={`h-[30px] cursor-pointer rounded-lg text-[12px] tabular-nums ${
                  option === day
                    ? "bg-ww-accent font-extrabold text-ww-on-accent"
                    : "font-semibold text-ww-text-3 hover:bg-ww-card"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
          <p className="text-[12px] text-ww-muted">{hint(frequency, day, month)}</p>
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
                ? "flex-1 cursor-pointer rounded-[12px] bg-ww-accent p-[13px] text-[14px] font-extrabold text-ww-on-accent hover:bg-ww-accent-hover"
                : "flex-1 cursor-not-allowed rounded-[12px] bg-ww-subtle p-[13px] text-[14px] font-extrabold text-ww-disabled"
            }
          >
            {submitting
              ? "Salvando..."
              : isEdit
                ? "Salvar alterações"
                : "Adicionar recorrência"}
          </button>
        </div>
      </div>
    </div>
  );
}
