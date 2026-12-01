import { SidebarSkeleton } from "@/components/sidebar-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Shown while the conversations resolve. Same shell and column as the page;
 * the main area is the blank chat's hero and composer, which need no data.
 */
export default function Loading() {
  return (
    <div className="relative z-10 font-body grid h-screen grid-cols-[248px_280px_minmax(0,1fr)] overflow-hidden text-ww-text max-[1099px]:grid-cols-[248px_minmax(0,1fr)] max-[767px]:h-auto max-[767px]:grid-cols-1 max-[767px]:overflow-visible">
      <SidebarSkeleton active="/ai" />

      <aside className="flex flex-col gap-[18px] border-r border-ww-border-soft px-3 pt-8 pb-5 max-[1099px]:hidden">
        <div className="flex h-[26px] items-center px-2 text-[15px] font-extrabold tracking-[-0.01em]">
          Conversas
        </div>
        <Skeleton className="h-[42px] rounded-[12px]" />
        <div className="flex flex-col gap-2 px-2.5 pt-1">
          <Skeleton className="h-3 w-[46px]" />
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-[18px] w-full" />
          ))}
        </div>
      </aside>

      <main className="flex min-h-0 min-w-0 flex-col max-[767px]:h-dvh">
        <div className="flex flex-[1_1_0] flex-col items-center justify-end gap-3.5 px-8 pt-10 pb-8 text-center">
          <div className="text-[15px] tracking-[-0.02em] text-ww-muted">
            <span className="font-bold">wallet</span>wise{" "}
            <span className="font-bold text-ww-accent-ink">AI</span>
          </div>
          <div className="text-[34px] font-extrabold tracking-[-0.03em] text-balance">
            Como posso ajudar com suas finanças?
          </div>
        </div>
        <div className="mx-auto w-full max-w-[760px] px-8 max-[767px]:px-4">
          <Skeleton className="h-[58px] rounded-[28px]" />
        </div>
        <div className="flex-[1_1_0]" />
      </main>
    </div>
  );
}
