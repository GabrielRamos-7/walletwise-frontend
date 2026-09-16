import { SidebarFrame, USER_CARD } from "@/components/sidebar";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * The sidebar as it looks while the session resolves. `loading.tsx` is a
 * Suspense fallback and cannot await, so the real `Sidebar` — which does — can't
 * be used there; the frame around it needs no data and is reused as-is, leaving
 * the nav live so the user can navigate away mid-load.
 */
export function SidebarSkeleton({ active }: { active: string }) {
  return (
    <SidebarFrame active={active}>
      <div className={USER_CARD}>
        <Skeleton className="size-8 shrink-0 rounded-full" />
        <div className="flex min-w-0 flex-col gap-1.5">
          <Skeleton className="h-[18px] w-[108px]" />
          <Skeleton className="h-3.5 w-[54px]" />
        </div>
      </div>
    </SidebarFrame>
  );
}
