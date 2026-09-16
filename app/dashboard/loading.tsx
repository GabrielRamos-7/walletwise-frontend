import { SidebarSkeleton } from "@/components/sidebar-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Shown while `getDashboard` resolves. The grid, the section order and the card
 * geometry are copied from `page.tsx` so the real screen replaces this one
 * without anything jumping. Titles that never depend on data stay as real text —
 * a skeleton bar where "Contas" will always say "Contas" is noise, not feedback.
 */

function AccountRow() {
  return (
    <li
      className="grid grid-cols-[34px_1fr_auto_34px] items-center gap-3.5 border-b border-ww-row-border py-3.5 pr-5 pl-[14px] last:border-b-0"
      style={{ borderLeft: "3px solid transparent" }}
    >
      <Skeleton className="size-[34px] rounded-[10px]" />
      <div className="flex min-w-0 flex-col gap-2">
        <Skeleton className="h-4 w-[136px]" />
        <Skeleton className="h-3 w-[88px]" />
      </div>
      <Skeleton className="h-[18px] w-[104px]" />
      <span aria-hidden />
    </li>
  );
}

function SummaryBox() {
  return (
    <div className="flex items-center gap-3.5 rounded-2xl border border-ww-border bg-ww-card p-5">
      <Skeleton className="size-[38px] shrink-0 rounded-[10px]" />
      <div className="flex min-w-0 flex-col gap-1">
        <Skeleton className="h-[18px] w-[124px]" />
        <Skeleton className="h-[30px] w-[148px]" />
      </div>
    </div>
  );
}

function RailRow() {
  return (
    <li className="grid grid-cols-[30px_1fr_auto] items-center gap-x-[11px] gap-y-1 border-b border-ww-row-border py-[13px] last:border-b-0">
      <Skeleton className="row-span-2 size-[30px] rounded-[9px]" />
      <Skeleton className="h-[15px] w-full max-w-[140px]" />
      <Skeleton className="h-[15px] w-[74px]" />
      <Skeleton className="h-[13px] w-full max-w-[116px]" />
      <Skeleton className="h-[13px] w-[46px]" />
    </li>
  );
}

export default function Loading() {
  return (
    <div className="font-mulish grid min-h-screen grid-cols-[248px_minmax(0,1fr)_356px] bg-ww-bg text-ww-text max-[1239px]:grid-cols-[232px_1fr] max-[767px]:grid-cols-1">
      <SidebarSkeleton active="/dashboard" />

      <main className="flex min-w-0 flex-col gap-[18px] px-10 pt-10 pb-16 max-[767px]:px-5 max-[767px]:pt-7 max-[767px]:pb-12">
        {/* BalanceHeader */}
        <header className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-bold tracking-[0.12em] text-ww-muted uppercase">
              Saldo total
            </span>
            <Skeleton className="h-10 w-[252px]" />
            <Skeleton className="h-4 w-[310px]" />
          </div>

          <div className="flex items-center gap-4">
            <Skeleton className="h-4 w-[152px]" />
            <Skeleton className="h-[43px] w-[122px] rounded-[12px]" />
          </div>
        </header>

        {/* AccountsCard */}
        <section className="flex flex-col rounded-2xl border border-ww-border bg-ww-card">
          <header className="flex items-center justify-between px-5 pt-[18px] pb-3">
            <h2 className="text-[13px] font-extrabold text-ww-text">Contas</h2>
            <Skeleton className="h-3.5 w-[124px]" />
          </header>
          <ul>
            <AccountRow />
            <AccountRow />
            <AccountRow />
          </ul>
        </section>

        {/* MonthSummary */}
        <div className="grid grid-cols-2 gap-[18px] max-[1023px]:grid-cols-1">
          <SummaryBox />
          <SummaryBox />
        </div>

        <div className="grid grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] gap-[18px] max-[1023px]:grid-cols-1">
          {/* CashflowChart */}
          <section className="flex flex-col gap-4 rounded-2xl border border-ww-border bg-ww-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[17px] font-extrabold tracking-[-0.01em]">
                Ganhos e Despesas
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <Skeleton className="h-7 w-[142px] rounded-[10px]" />
                <Skeleton className="h-7 w-[116px] rounded-[10px]" />
                <Skeleton className="h-6 w-[124px] rounded-md" />
              </div>
            </div>

            <div className="flex gap-3.5">
              <Skeleton className="h-[11px] w-[62px]" />
              <Skeleton className="h-[11px] w-[70px]" />
              <Skeleton className="h-[11px] w-[74px]" />
            </div>

            <Skeleton className="h-[210px] w-full rounded-xl" />
          </section>

          {/* CategoryChart */}
          <section className="flex flex-col gap-4 rounded-2xl border border-ww-border bg-ww-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[17px] font-extrabold tracking-[-0.01em]">
                Gastos por categoria
              </h2>
              <div className="flex items-center gap-2">
                <Skeleton className="h-7 w-[112px] rounded-[10px]" />
                <Skeleton className="h-6 w-[58px] rounded-md" />
              </div>
            </div>

            <Skeleton className="h-[18px] w-[196px]" />

            {/* The donut, drawn as one: a bar here would read as a third chart
                control rather than as the ring it is about to become. */}
            <Skeleton className="mx-auto size-[184px] rounded-full" />

            <ul className="flex flex-col">
              {Array.from({ length: 5 }).map((_, index) => (
                <li
                  key={index}
                  className="grid grid-cols-[12px_1fr_auto] items-center gap-2 border-b border-ww-border-soft py-[7px] last:border-b-0"
                >
                  <Skeleton className="size-2 rounded-full" />
                  <Skeleton className="h-4 w-[108px]" />
                  <Skeleton className="h-4 w-[78px]" />
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>

      {/* RecentTransactions */}
      <aside className="flex min-w-0 flex-col gap-3 border-l border-ww-border-soft px-8 pt-10 pb-16 max-[1239px]:border-t max-[1239px]:border-l-0 max-[1239px]:px-10 max-[1239px]:pt-[30px] max-[1239px]:pb-14 max-[767px]:px-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-extrabold">Transações</h2>
          <Skeleton className="h-3.5 w-[58px]" />
        </div>
        <ul>
          {Array.from({ length: 8 }).map((_, index) => (
            <RailRow key={index} />
          ))}
        </ul>
      </aside>
    </div>
  );
}
