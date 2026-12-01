import { SidebarSkeleton } from "@/components/sidebar-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

const WEEKDAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

/**
 * Shown while the month resolves. Same shell, header geometry and grid as
 * the page, so the days land where their placeholders were. The weekday row
 * is real text; it never waits on data.
 */
export default function Loading() {
  return (
    <div className="relative z-10 font-body grid min-h-screen grid-cols-[248px_minmax(0,1fr)] text-ww-text max-[767px]:grid-cols-1">
      <SidebarSkeleton active="/calendario" />

      <main className="flex min-w-0 flex-col gap-[26px] px-12 pt-10 pb-16 max-[767px]:px-5 max-[767px]:pt-7 max-[767px]:pb-12">
        <div className="flex flex-wrap items-center gap-3.5">
          <Skeleton className="h-10 w-[230px]" />
          <Skeleton className="h-[42px] w-[134px] rounded-[12px]" />
          <Skeleton className="h-[42px] w-[118px] rounded-[12px]" />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="grid grid-cols-7 gap-1.5">
            {WEEKDAYS.map((label) => (
              <div
                key={label}
                className="flex h-[34px] items-center justify-center rounded-lg bg-ww-card text-[12px] font-bold text-ww-muted"
              >
                {label}
              </div>
            ))}
          </div>
          {Array.from({ length: 5 }).map((_, week) => (
            <div key={week} className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: 7 }).map((_, day) => (
                <Skeleton key={day} className="h-[110px] rounded-[10px]" />
              ))}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
