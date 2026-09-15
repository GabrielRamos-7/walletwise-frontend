import Link from "next/link";
import { PaymentMethodIcon } from "./payment-method-icon";
import type { DashboardAccount } from "@/lib/api/dashboard";
import type { TransactionRow } from "@/lib/api/transactions";
import { formatBRL, formatDate } from "@/lib/format";
import { categoryLabels } from "@/lib/labels";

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
    <aside className="flex min-w-0 flex-col gap-3 border-l border-ww-border-soft px-8 pt-10 pb-16 max-[1239px]:border-t max-[1239px]:border-l-0 max-[1239px]:px-10 max-[1239px]:pt-[30px] max-[1239px]:pb-14 max-[767px]:px-5">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-extrabold">Transações</h2>
        <Link
          href="/transactions"
          className="text-[12px] font-bold text-ww-link hover:text-ww-link-hover"
        >
          Ver todas
        </Link>
      </div>

      {transactions.length === 0 ? (
        <p className="px-1.5 py-7 text-center text-[13px] text-ww-muted">
          {scoped
            ? "Nenhuma transação nesta conta."
            : "Nenhuma transação registrada ainda."}
        </p>
      ) : (
        <ul>
          {transactions.map((transaction) => {
            const amount = Number(transaction.amount);
            const isIncome = transaction.type === "DEPOSIT";

            return (
              <li
                key={transaction.id}
                className="grid grid-cols-[30px_1fr_auto] items-center gap-x-[11px] gap-y-1 border-b border-ww-row-border py-[13px] last:border-b-0"
              >
                <PaymentMethodIcon method={transaction.paymentMethod} />

                <span className="truncate text-[13px] font-bold text-ww-text">
                  {transaction.name}
                </span>
                <span
                  className={`text-[13px] font-extrabold tabular-nums ${
                    isIncome ? "text-ww-accent-ink" : "text-ww-text-2"
                  }`}
                >
                  {isIncome ? "+" : "−"} {formatBRL(Math.abs(amount))}
                </span>

                <span className="truncate text-[11px] text-ww-muted-2">
                  {categoryLabels[transaction.category]} ·{" "}
                  {accountNames.get(transaction.accountId) ?? "Conta removida"}
                </span>
                <span className="text-[11px] whitespace-nowrap text-ww-muted-2">
                  {formatDate(transaction.date)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
