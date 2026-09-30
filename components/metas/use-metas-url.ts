"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { GoalFilterId } from "@/lib/goal-status";

type MetasUrl = {
  status: GoalFilterId;
  goalId: string | null;
};

/**
 * The selected filter and the open goal live in the URL, so the drawer survives
 * a reload and the server component stays the only place the data is fetched.
 * Rebuilt from the state rather than patched onto the live query string — this
 * screen owns every param it reads, the same arrangement the dashboard uses.
 */
export function useMetasUrl(current: MetasUrl) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function update(changes: Partial<MetasUrl>) {
    const next = { ...current, ...changes };
    const params = new URLSearchParams();

    // "todas" is the default, so leaving it out keeps the URL clean.
    if (next.status !== "todas") params.set("status", next.status);
    if (next.goalId) params.set("goal", next.goalId);

    const query = params.toString();

    startTransition(() => {
      router.push(query ? `/metas?${query}` : "/metas", { scroll: false });
    });
  }

  return { update, isPending };
}
