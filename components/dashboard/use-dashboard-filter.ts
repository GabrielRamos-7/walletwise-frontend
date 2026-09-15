"use client";

import { useRouter } from "next/navigation";
import {
  applyDashboardFilter,
  type DashboardFilter,
} from "@/lib/dashboard-filters";

/**
 * Pushes a changed filter into the URL, which re-runs the server component and
 * refetches. The next URL is rebuilt from the filter rather than patched onto
 * the live query string: the dashboard owns every param it reads, so
 * reconstructing is lossless and avoids a `useSearchParams` Suspense boundary.
 */
export function useDashboardFilter(filter: DashboardFilter) {
  const router = useRouter();

  return (changes: Partial<DashboardFilter>) => {
    const query = applyDashboardFilter(new URLSearchParams(), {
      ...filter,
      ...changes,
    }).toString();

    router.push(query ? `/dashboard?${query}` : "/dashboard", {
      scroll: false,
    });
  };
}
