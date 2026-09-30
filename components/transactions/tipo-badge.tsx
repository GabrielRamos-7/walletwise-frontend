import { transactionTypeLabels, type TransactionType } from "@/lib/labels";

/**
 * The handoff derives the tipo from the category and the amount's sign, because
 * its mock rows carry no type. The API stores `type` explicitly on every row —
 * the same field the Nova transação form writes — so it is read directly here;
 * derivation would only be a chance to disagree with the record.
 */
const TONE: Record<TransactionType, string> = {
  EXPENSE: "bg-ww-badge-expense-bg text-ww-badge-expense",
  DEPOSIT: "bg-ww-badge-deposit-bg text-ww-badge-deposit",
  INVESTMENT: "bg-ww-badge-investment-bg text-ww-badge-investment",
  BANK_TRANSFER: "bg-ww-badge-transfer-bg text-ww-badge-transfer",
};

export function TipoBadge({ type }: { type: TransactionType }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full py-[3px] pr-2.5 pl-2 ${TONE[type]}`}
    >
      {/* Dot takes its colour from the label via currentColor. */}
      <span
        aria-hidden
        className="size-[7px] shrink-0 rounded-full bg-current"
      />
      <span className="text-[11px] font-bold whitespace-nowrap">
        {transactionTypeLabels[type]}
      </span>
    </span>
  );
}
