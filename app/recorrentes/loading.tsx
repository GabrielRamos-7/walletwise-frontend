import { SidebarSkeleton } from "@/components/sidebar-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Shown while the recurrences resolve. Mirrors `page.tsx` block for block -
 * summary panel, month strip, then agenda and gerenciar side by side - so the
 * content lands where its placeholders were. The title never waits on data.
 */
function ListCard({ rows }: { rows: number }) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-ww-border bg-ww-card px-6 py-5">
      <Skeleton className="h-5 w-[110px]" />
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="grid grid-cols-[52px_1fr] items-center gap-3.5">
          <Skeleton className="size-[52px] rounded-[12px]" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-3 w-[70px]" />
            <Skeleton className="h-4 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Loading() {
  return (
    <div className="font-mulish grid min-h-screen grid-cols-[248px_1fr] bg-ww-bg text-ww-text max-[767px]:grid-cols-1">
      <SidebarSkeleton active="/recorrentes" />

      <main className="flex min-w-0 flex-col gap-7 px-12 pt-10 pb-16 max-[767px]:px-5 max-[767px]:pt-7 max-[767px]:pb-12">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <h1 className="text-[32px] font-extrabold tracking-[-0.025em]">
            Transações recorrentes
          </h1>
          <Skeleton className="h-[45px] w-[168px] rounded-[12px]" />
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-9 rounded-2xl border border-ww-border bg-ww-card px-7 py-6">
            <Skeleton className="size-[190px] rounded-full" />
            <div className="grid flex-[1_1_320px] grid-cols-2 gap-x-7 gap-y-[22px]">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="flex flex-col gap-2">
                  <Skeleton className="h-3 w-[80px]" />
                  <Skeleton className="h-7 w-[150px] max-w-full" />
                </div>
              ))}
            </div>
            <div className="flex flex-[0_1_220px] flex-col gap-2.5">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-3.5 w-full" />
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-2xl border border-ww-border bg-ww-card px-6 py-5">
            <Skeleton className="h-5 w-[160px]" />
            <Skeleton className="h-[62px] w-full rounded-lg" />
          </div>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,380px),1fr))] items-start gap-5">
            <ListCard rows={3} />
            <ListCard rows={4} />
          </div>
        </div>
      </main>
    </div>
  );
}
