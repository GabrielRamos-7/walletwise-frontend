import { SidebarSkeleton } from "@/components/sidebar-skeleton";
import { TRANSACTIONS_GRID } from "@/components/transactions/grid";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Shown while `getTransactions` resolves. Mirrors `page.tsx`: same grid, same
 * section order, same table column template — so the rows land exactly where
 * their placeholders were. The page title is real text; it never waits on data.
 */

function SummaryCard() {
  return (
    <div className="flex flex-col gap-[7px] rounded-[12px] border border-ww-border bg-ww-card p-[22px]">
      <Skeleton className="h-[18px] w-[92px]" />
      <Skeleton className="h-[30px] w-[168px]" />
      <Skeleton className="h-4 w-[136px]" />
    </div>
  );
}

function TableRow() {
  return (
    <div
      className={`${TRANSACTIONS_GRID} items-center border-b border-ww-row-border px-6 py-[17px] max-[767px]:px-[18px] max-[767px]:py-[15px]`}
    >
      <Skeleton className="h-4 w-full max-w-[236px]" />
      <Skeleton className="h-3.5 w-[94px]" />
      <div className="max-[767px]:hidden">
        <Skeleton className="h-[21px] w-[92px] rounded-full" />
      </div>
      <div className="max-[1150px]:hidden">
        <Skeleton className="h-3.5 w-[104px]" />
      </div>
      <div className="max-[767px]:hidden">
        <Skeleton className="h-3.5 w-[76px]" />
      </div>
      <Skeleton className="ml-auto h-4 w-[88px] max-[767px]:col-start-2 max-[767px]:row-start-1" />
      <div className="flex items-center justify-end gap-1.5 max-[767px]:col-start-2 max-[767px]:row-start-2">
        <Skeleton className="size-[26px] rounded-lg" />
        <Skeleton className="size-[26px] rounded-lg" />
      </div>
    </div>
  );
}

export default function Loading() {
  return (
    <div className="font-mulish grid min-h-screen grid-cols-[248px_1fr] bg-ww-bg text-ww-text max-[767px]:grid-cols-1">
      <SidebarSkeleton active="/transactions" />

      <main className="flex min-w-0 flex-col gap-8 px-12 pt-10 pb-16 max-[767px]:px-5 max-[767px]:pt-7 max-[767px]:pb-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-3">
            <h1 className="text-[32px] font-extrabold tracking-tight">
              Transações
            </h1>

            {/* DateFilters: month stepper, months-back slider, calendar button.
                All three read the date filter out of the URL, so they wait. */}
            <div className="flex flex-wrap items-center gap-[10px]">
              <Skeleton className="h-[42px] w-[222px] rounded-[12px]" />
              <Skeleton className="h-[43px] w-[220px] rounded-[12px]" />
              <Skeleton className="h-[46px] w-[162px] rounded-[12px]" />
            </div>
          </div>

          {/* HeaderActions */}
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-[54px] w-[214px] rounded-[12px]" />
            <Skeleton className="h-[45px] w-[138px] rounded-[12px]" />
            <Skeleton className="h-[45px] w-[158px] rounded-[12px]" />
          </div>
        </div>

        {/* SummaryCards */}
        <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(232px,1fr))] max-[767px]:grid-cols-1">
          <SummaryCard />
          <SummaryCard />
          <SummaryCard />
        </div>

        {/* TransactionsTable */}
        <div className="flex flex-col gap-[18px]">
          <div className="flex flex-wrap items-center justify-between gap-5">
            {/* The chips are built from the categories the rows actually
                contain, so their number is unknown until the data lands. */}
            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-[37px] w-[86px] rounded-full" />
              <Skeleton className="h-[37px] w-[104px] rounded-full" />
              <Skeleton className="h-[37px] w-[92px] rounded-full" />
              <Skeleton className="h-[37px] w-[118px] rounded-full" />
            </div>

            <div className="flex w-[260px] flex-col gap-1.5">
              <span className="text-[12px] font-semibold text-ww-text-2">
                Buscar
              </span>
              <Skeleton className="h-[42px] w-full rounded-[12px]" />
            </div>
          </div>

          <div className="overflow-hidden overflow-x-auto rounded-[12px] border border-ww-border bg-ww-card max-[767px]:overflow-x-visible">
            <div
              className={`${TRANSACTIONS_GRID} items-center border-b border-ww-border-soft px-6 py-[15px] max-[767px]:hidden`}
            >
              <Skeleton className="h-3 w-[96px]" />
              <Skeleton className="h-3 w-[72px]" />
              <Skeleton className="h-3 w-[42px]" />
              <Skeleton className="h-3 w-[62px] max-[1150px]:hidden" />
              <Skeleton className="h-3 w-[54px]" />
              <Skeleton className="ml-auto h-3 w-[48px]" />
              <span aria-hidden />
            </div>

            {Array.from({ length: 8 }).map((_, index) => (
              <TableRow key={index} />
            ))}

            <div className="flex items-center justify-between gap-4 px-6 py-[15px]">
              <Skeleton className="h-3.5 w-[104px]" />
              <Skeleton className="h-3.5 w-[136px]" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
