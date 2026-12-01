"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ModalHeader, ModalShell } from "@/components/ui/modal-shell";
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

export type EditableAccount = {
  id: string;
  name: string;
  type: string;
  institution: string | null;
  balance: string;
};

/**
 * One form for both creating and editing, the same shape the transaction form
 * uses: passing an `account` prefills the fields and submits a PUT to its id.
 */
export function AccountFormModal({
  firstAccount = false,
  account,
  onClose,
}: {
  firstAccount?: boolean;
  account?: EditableAccount;
  onClose: () => void;
}) {
  const router = useRouter();
  const isEdit = account !== undefined;

  const [name, setName] = useState(account?.name ?? "");
  const [type, setType] = useState<(typeof TYPES)[number]>(
    (account?.type as (typeof TYPES)[number]) ?? "OTHER",
  );
  const [institution, setInstitution] = useState(account?.institution ?? "");
  // A card's balance is held negative; the field edits the amount owed.
  const [balance, setBalance] = useState(
    account ? Math.abs(Number(account.balance)).toFixed(2).replace(".", ",") : "",
  );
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
        `${process.env.NEXT_PUBLIC_API_URL}/api/accounts${isEdit ? `/${account.id}` : ""}`,
        {
          method: isEdit ? "PUT" : "POST",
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
        title: `${name.trim()} ${isEdit ? "atualizada" : "criada"}`,
        description:
          firstAccount && !isEdit
            ? "Próximo passo: registrar transações."
            : undefined,
      });
      // Re-run the server query so the balance total and charts stay consistent.
      router.refresh();
    } catch {
      setError(
        `Não foi possível ${isEdit ? "salvar" : "criar"} a conta. Tente novamente.`,
      );
      setSubmitting(false);
    }
  }

  return (
    <ModalShell onClose={onClose} label={isEdit ? "Editar conta" : "Nova conta"}>
      <ModalHeader
        eyebrow={isEdit ? "Editar conta" : "Nova conta"}
        title={isEdit ? account.name : "Adicionar conta"}
        onClose={onClose}
      />

      {firstAccount && (
        <p className="rounded-[12px] border border-white/10 bg-white/[0.04] p-3 text-[12px] leading-[1.5] text-gray-400">
          Pode ser uma conta bancária, um cartão, uma carteira em dinheiro ou
          simplesmente seus gastos gerais.
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="acc-name" className="lbl">
          Nome da conta
        </label>
        <input
          id="acc-name"
          type="text"
          placeholder="Ex.: Conta Nubank"
          autoComplete="off"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="f-input"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="lbl">Tipo</span>
        <div className="seg !flex flex-wrap">
          {TYPES.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === type}
              onClick={() => setType(option)}
            >
              {TYPE_LABELS[option]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="acc-inst" className="lbl">
            Instituição
          </label>
          <select
            id="acc-inst"
            value={institution}
            onChange={(event) => setInstitution(event.target.value)}
            className="f-input"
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
          <label htmlFor="acc-balance" className="lbl">
            {isEdit ? "Saldo (R$)" : "Saldo inicial (R$)"}
          </label>
          <input
            id="acc-balance"
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            autoComplete="off"
            value={balance}
            onChange={(event) =>
              setBalance(event.target.value.replace(/[^0-9,.]/g, ""))
            }
            className="f-input tnum"
          />
        </div>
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
              : "Salvar conta"}
        </button>
      </div>
    </ModalShell>
  );
}
