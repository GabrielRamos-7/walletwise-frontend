import Link from "next/link";
import { PaymentMethodIcon } from "./payment-method-icon";
import type { DashboardAccount } from "@/lib/api/dashboard";
import type { TransactionRow } from "@/lib/api/transactions";
import { formatBRL } from "@/lib/format";
import { categoryLabels } from "@/lib/labels";

/** "2026-12-09" -> "09 dez", the compact date the design shows. */
function shortDay(iso: string) {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  const name = new Date(year, month - 1, 1)
    .toLocaleDateString("pt-BR", { month: "short" })
    .replace(".", "");
  return `${String(day).padStart(2, "0")} ${name}`;
}

export function RecentTransactions({
  transactions,
  accounts,
  scoped,
}: {
  transactions: TransactionRow[];
  accounts: DashboardAccount[];
  scoped: boolean;
}) {
  // The endpoint returns account names in the same payload, so the row's
  // account is resolved here rather than asking the API for a join.
  const accountNames = new Map(
    accounts.map((account) => [account.id, account.name]),
  );

  return (
    <aside
      id="recent"
      className="relative flex min-w-0 flex-col gap-3 border-l border-white/[0.06] bg-black/30 px-8 pt-10 pb-16 backdrop-blur-xl max-[1239px]:border-t max-[1239px]:border-l-0 max-[1239px]:px-10 max-[1239px]:pt-[30px] max-[1239px]:pb-14 max-[767px]:px-5">
      <div className="mb-1 flex items-center justify-between">
        <h2 className="font-geist text-[16px] font-semibold">Transações</h2>
        <Link
          href="/transactions"
          className="link !text-[12px]"
        >
          Ver todas
        </Link>
      </div>

      {transactions.length === 0 ? (
        <p className="px-1.5 py-7 text-center text-[13px] text-gray-500">
          {scoped
            ? "Nenhuma transação nesta conta."
            : "Nenhuma transação registrada ainda."}
        </p>
      ) : (
        <ul>
          {transactions.map((transaction, index) => {
            const amount = Number(transaction.amount);
            const isIncome = transaction.type === "DEPOSIT";

            return (
              <li
                key={transaction.id}
                className="tx-row grid grid-cols-[32px_1fr_auto] items-center gap-x-[11px] gap-y-1 border-b border-white/[0.05] px-1.5 py-[13px] last:border-b-0"
                style={{
                  animation: `animationIn .6s var(--ease-out) ${0.05 * index}s both`,
                }}
              >
                <PaymentMethodIcon
                  method={transaction.paymentMethod}
                  income={isIncome}
                />

                <span className="truncate text-[13px] font-bold">
                  {transaction.name}
                </span>
                <span
                  className={`tnum text-[13px] font-extrabold ${
                    isIncome ? "text-emerald-400" : "text-gray-200"
                  }`}
                >
                  {isIncome ? "+" : "−"} {formatBRL(Math.abs(amount))}
                </span>

                <span className="truncate text-[11px] text-gray-500">
                  {categoryLabels[transaction.category]} ·{" "}
                  {accountNames.get(transaction.accountId) ?? "Conta removida"}
                </span>
                <span className="text-[11px] whitespace-nowrap text-gray-500">
                  {shortDay(transaction.date)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
