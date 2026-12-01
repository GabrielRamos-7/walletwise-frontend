"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ModalHeader, ModalShell } from "@/components/ui/modal-shell";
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

  const fieldClass = "f-input";
  const labelClass = "lbl";

  return (
    <ModalShell
      onClose={onClose}
      label={isEdit ? "Editar recorrência" : "Nova recorrência"}
      maxWidth={500}
    >
      <ModalHeader
        eyebrow={isEdit ? "Editar" : "Recorrência"}
        title={isEdit ? "Editar recorrência" : "Nova recorrência"}
        onClose={onClose}
      />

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
          <div className="seg">
            {RECURRENT_TYPES.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={option === type}
                onClick={() => setType(option)}
                >
                {recurrentTypeLabels[option]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 max-[520px]:grid-cols-1">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="rec-account" className={labelClass}>
              Conta
            </label>
            {accounts.length === 0 ? (
              <span className="py-3 text-[13px] text-gray-400">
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

        <div className="grid grid-cols-2 gap-4 max-[520px]:grid-cols-1">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="rec-val" className={labelClass}>
              Valor
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-[14px] -translate-y-1/2 text-[14px] text-gray-500">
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
                className={`${fieldClass} tnum !pl-10`}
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
          <div className="grid grid-cols-7 gap-[3px] rounded-[12px] border border-white/[0.09] bg-white/[0.03] p-2">
            {DAYS.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={option === day}
                onClick={() => setDay(option)}
                className={`m tnum !h-[30px] ${option === day ? "end" : ""}`}
              >
                {option}
              </button>
            ))}
          </div>
          <p className="text-[12px] text-gray-500">{hint(frequency, day, month)}</p>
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
              : "Adicionar recorrência"}
        </button>
      </div>
    </ModalShell>
  );
}
