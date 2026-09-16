"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import {
  applyDashboardFilter,
  type DashboardFilter,
} from "@/lib/dashboard-filters";

/**
 * Pushes a changed filter into the URL, which re-runs the server component and
 * refetches. The next URL is rebuilt from the filter rather than patched onto
 * the live query string: the dashboard owns every param it reads, so
 * reconstructing is lossless and avoids a `useSearchParams` Suspense boundary.
 *
 * `router.push` is wrapped in `startTransition` so `isPending` tracks the
 * navigation until the refetched page finishes rendering — each caller gets
 * its own transition, so a chart only shows pending state for changes made
 * through its own controls.
 */
export function useDashboardFilter(filter: DashboardFilter) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function update(changes: Partial<DashboardFilter>) {
    const query = applyDashboardFilter(new URLSearchParams(), {
      ...filter,
      ...changes,
    }).toString();

    startTransition(() => {
      router.push(query ? `/dashboard?${query}` : "/dashboard", {
        scroll: false,
      });
    });
  }

  return { update, isPending };
}
