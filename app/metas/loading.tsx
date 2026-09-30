import { SidebarSkeleton } from "@/components/sidebar-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Shown while the goals and accounts resolve. Mirrors `page.tsx`: same grid,
 * same section order, same row template — so the goals land exactly where their
 * placeholders were. The page title is real text; it never waits on data.
 */
function GoalRow() {
  return (
    <div className="grid grid-cols-[34px_1fr_180px] items-center gap-4 border-b border-ww-row-border px-[22px] py-[18px] last:border-b-0 max-[767px]:grid-cols-[34px_1fr]">
      <Skeleton className="size-[34px] rounded-[10px]" />

      <div className="flex flex-col gap-1.5">
        <Skeleton className="h-4 w-[172px]" />
        <Skeleton className="h-3 w-[86px]" />
        <Skeleton className="h-2.5 w-full rounded-full" />
      </div>

      <div className="flex flex-col items-end gap-1.5 max-[767px]:col-span-2 max-[767px]:items-start">
        <Skeleton className="h-[18px] w-[142px]" />
        <Skeleton className="h-3 w-[104px]" />
      </div>
    </div>
  );
}

export default function Loading() {
  return (
    <div className="font-mulish grid min-h-screen grid-cols-[248px_1fr] bg-ww-bg text-ww-text max-[767px]:grid-cols-1">
      <SidebarSkeleton active="/metas" />

      <main className="flex min-w-0 flex-col gap-[26px] px-10 pt-10 pb-18 max-[767px]:px-[22px] max-[767px]:pt-7 max-[767px]:pb-12">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="flex flex-col gap-2">
            <h1 className="text-[32px] font-extrabold tracking-tight">Metas</h1>
            {/* The headline counts how many goals are behind pace, so it waits. */}
            <Skeleton className="h-[23px] w-[420px] max-w-full" />
            <Skeleton className="h-[17px] w-[300px] max-w-full" />
          </div>
          <Skeleton className="h-[45px] w-[142px] rounded-[12px]" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-[37px] w-[92px] rounded-full" />
            <Skeleton className="h-[37px] w-[108px] rounded-full" />
            <Skeleton className="h-[37px] w-[142px] rounded-full" />
            <Skeleton className="h-[37px] w-[112px] rounded-full" />
            <Skeleton className="h-[37px] w-[118px] rounded-full" />
          </div>
          <Skeleton className="h-4 w-[254px]" />
        </div>

        <div className="overflow-hidden rounded-2xl border border-ww-border bg-ww-card">
          {Array.from({ length: 5 }).map((_, index) => (
            <GoalRow key={index} />
          ))}
        </div>
      </main>
    </div>
  );
}
