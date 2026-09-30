import { headers } from "next/headers";
import type { GoalDetail, GoalSummary } from "../goals";

/**
 * Server-only. The shared goal types and the icon/colour lists live in
 * `lib/goals.ts` so client components can reach them without dragging
 * `next/headers` into the browser bundle.
 */
async function fetchGoals<T>(path: string): Promise<T> {
  const cookie = (await headers()).get("cookie");

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/goals${path}`,
    {
      headers: cookie ? { cookie } : undefined,
      // Per-user, per-request data; never serve it from the cache.
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(`Failed to load goals (${response.status})`);
  }

  return (await response.json()) as T;
}

export function getGoals() {
  return fetchGoals<GoalSummary[]>("");
}

export function getGoal(id: string) {
  return fetchGoals<GoalDetail>(`/${id}`);
}
