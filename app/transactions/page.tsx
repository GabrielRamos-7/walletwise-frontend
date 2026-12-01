import { Sidebar } from "@/components/sidebar";
import { DateFilters } from "@/components/transactions/date-filters";
import { HeaderActions } from "@/components/transactions/header-actions";
import { SummaryCards } from "@/components/transactions/summary-cards";
import { TransactionsTable } from "@/components/transactions/transactions-table";
import { getTransactions } from "@/lib/api/transactions";
import { parseDateFilter, toApiQuery } from "@/lib/transaction-filters";

export default async function Transactions({
  searchParams,
}: PageProps<"/transactions">) {
  const params = await searchParams;

  // The date filter and the account live in the URL, so this server component
  // is the single place the query is derived from.
  const filter = parseDateFilter(params);
  const account = Array.isArray(params.account)
    ? params.account[0]
    : params.account;

  const data = await getTransactions(toApiQuery(filter, account));

  return (
    <div className="relative z-10 font-body grid min-h-screen grid-cols-[248px_1fr] text-ww-text max-[767px]:grid-cols-1">
      <Sidebar active="/transactions" />

      <main
        data-tx-main
        className="relative flex min-w-0 flex-col gap-8 px-12 pt-10 pb-16 max-[767px]:px-5 max-[767px]:pt-24 max-[767px]:pb-12"
      >
        <div className="cb-noise pointer-events-none absolute inset-0" />
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-4">
            <h1 className="font-geist text-[40px] leading-none font-light tracking-tight">
              Transa<span className="cb-gradient-text">ções</span>
            </h1>
            <DateFilters filter={filter} />
          </div>
          <HeaderActions
            accounts={data.accounts}
            selectedAccount={account ?? null}
          />
        </div>

        <SummaryCards summary={data.summary} />

        <TransactionsTable rows={data.transactions} accounts={data.accounts} />
      </main>
    </div>
  );
}
