"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";
import { accountTypeLabels } from "@/lib/labels";

/** The subset of AccountType the design's segmented control offers. `OTHER`
 *  is labelled "Gerais" and leads on the empty screen, where a first account is
 *  usually just "my spending" rather than a real bank. */
const TYPES = ["OTHER", "CHECKING", "SAVINGS", "CREDIT_CARD", "CASH"] as const;

const TYPE_LABELS: Record<(typeof TYPES)[number], string> = {
  ...accountTypeLabels,
  OTHER: "Gerais",
} as Record<(typeof TYPES)[number], string>;

const INSTITUTIONS = [
  "Nubank",
  "Itaú",
  "Bradesco",
  "Banco do Brasil",
  "Caixa",
  "Santander",
  "Inter",
  "C6 Bank",
  "Outra",
];

export function AccountFormModal({
  firstAccount = false,
  onClose,
}: {
  firstAccount?: boolean;
  onClose: () => void;
}) {
  const router = useRouter();

  const [name, setName] = useState("");
  const [type, setType] = useState<(typeof TYPES)[number]>("OTHER");
  const [institution, setInstitution] = useState("");
  const [balance, setBalance] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = name.trim().length >= 2;

  async function submit() {
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    setError(null);

    const amount = Number(balance.replace(",", ".")) || 0;

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/accounts`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          // The session cookie lives on the API's origin.
          credentials: "include",
          body: JSON.stringify({
            name: name.trim(),
            type,
            institution: institution || null,
            // A card's opening balance is money owed, so it is stored negative.
            balance: String(type === "CREDIT_CARD" ? -Math.abs(amount) : amount),
          }),
        },
      );

      if (!response.ok) throw new Error(String(response.status));

      onClose();
      toast.add({
        type: "success",
        title: `${name.trim()} criada`,
        description: firstAccount
          ? "Próximo passo: registrar transações."
          : undefined,
      });
      // Re-run the server query so the balance total and charts stay consistent.
      router.refresh();
    } catch {
      setError("Não foi possível criar a conta. Tente novamente.");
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
        aria-label="Nova conta"
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[88vh] w-full max-w-[420px] flex-col gap-5 overflow-y-auto rounded-2xl border border-ww-border bg-ww-card p-[26px]"
        style={{ boxShadow: "0 24px 60px var(--ww-shadow)" }}
      >
        <div className="flex items-center justify-between">
          <div className="text-[18px] font-extrabold text-ww-text">
            Nova conta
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

        {firstAccount && (
          <p className="rounded-[10px] bg-ww-subtle p-3 text-[12px] leading-[1.5] text-ww-muted">
            Pode ser uma conta bancária, um cartão, uma carteira em dinheiro ou
            simplesmente seus gastos gerais.
          </p>
        )}

        <div className="flex flex-col gap-1.5">
          <label htmlFor="acc-name" className={labelClass}>
            Nome
          </label>
          <input
            id="acc-name"
            type="text"
            placeholder="Ex: Gastos gerais"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={fieldClass}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className={labelClass}>Tipo</span>
          <div className="flex flex-wrap gap-1.5 rounded-[12px] border border-ww-border bg-ww-subtle p-1">
            {TYPES.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={option === type}
                onClick={() => setType(option)}
                className={`h-[34px] flex-1 cursor-pointer rounded-[9px] px-2 text-[12px] font-bold whitespace-nowrap ${
                  option === type
                    ? "bg-ww-accent text-ww-on-accent"
                    : "bg-transparent text-ww-muted"
                }`}
              >
                {TYPE_LABELS[option]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="acc-inst" className={labelClass}>
              Instituição
            </label>
            <select
              id="acc-inst"
              value={institution}
              onChange={(event) => setInstitution(event.target.value)}
              className={fieldClass}
            >
              <option value="">Nenhuma</option>
              {INSTITUTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="acc-balance" className={labelClass}>
              Saldo inicial
            </label>
            <div className="relative">
              <span className="absolute top-1/2 left-[14px] -translate-y-1/2 text-[14px] text-ww-muted">
                R$
              </span>
              <input
                id="acc-balance"
                type="text"
                inputMode="decimal"
                placeholder="0,00"
                value={balance}
                onChange={(event) =>
                  setBalance(event.target.value.replace(/[^0-9,.]/g, ""))
                }
                className={`${fieldClass} pl-10 tabular-nums`}
              />
            </div>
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
            {submitting ? "Criando..." : "Criar conta"}
          </button>
        </div>
      </div>
    </div>
  );
}
