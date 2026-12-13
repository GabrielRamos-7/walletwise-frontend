import { Sidebar } from "@/components/sidebar";
import { AccountsCard } from "@/components/dashboard/accounts-card";
import { BalanceHeader } from "@/components/dashboard/balance-header";
import { CashflowChart } from "@/components/dashboard/cashflow-chart";
import { CategoryChart } from "@/components/dashboard/category-chart";
import { EmptyDashboard } from "@/components/dashboard/empty-dashboard";
import { MonthSummary } from "@/components/dashboard/month-summary";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import { getDashboard } from "@/lib/api/dashboard";
import { parseDashboardFilter, toApiQuery } from "@/lib/dashboard-filters";

export default async function Dashboard({
  searchParams,
}: PageProps<"/dashboard">) {
  const params = await searchParams;

  // The account scope and both chart ranges live in the URL, so this server
  // component is the single place the API query is derived from.
  const filter = parseDashboardFilter(params);
  const data = await getDashboard(toApiQuery(filter));

  const hasAccounts = data.accounts.length > 0;

  // The scope line reports what the line chart is actually showing.
  const periodResult = data.chartTransactions.reduce(
    (sum, bucket) => sum + Number(bucket.total),
    0,
  );

  return (
    <div className="relative z-10 font-body grid min-h-screen grid-cols-[248px_minmax(0,1fr)_356px] text-ww-text max-[1239px]:grid-cols-[232px_1fr] max-[767px]:grid-cols-1">
      <Sidebar active="/dashboard" />

      {hasAccounts ? (
        <>
          <main className="relative flex min-w-0 flex-col gap-[18px] px-10 pt-10 pb-16 max-[767px]:px-5 max-[767px]:pt-24 max-[767px]:pb-12">
            <div className="cb-noise pointer-events-none absolute inset-0" />
            <BalanceHeader
              accounts={data.accounts}
              selectedAccountId={filter.accountId}
              monthResult={periodResult}
            />

            <AccountsCard accounts={data.accounts} filter={filter} />

            <MonthSummary
              earnings={data.currentMonthEarnings}
              expenses={data.currentMonthExpenses}
              pendingRecurrent={data.pendingRecurrentExpenses}
            />

            <div className="grid grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] gap-[18px] max-[1023px]:grid-cols-1">
              <CashflowChart
                buckets={data.chartTransactions}
                filter={filter}
              />
              <CategoryChart categories={data.categories} filter={filter} />
            </div>
          </main>

          <RecentTransactions
            transactions={data.transactions}
            accounts={data.accounts}
            scoped={filter.accountId !== null}
          />
        </>
      ) : (
        <EmptyDashboard />
      )}
    </div>
  );
}
