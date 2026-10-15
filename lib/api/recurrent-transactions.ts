import { headers } from "next/headers";
import type { RecurrencesResponse } from "../recurrences";

/**
 * Server-only: the Recorrentes page's data. The shared types live in
 * `lib/recurrences.ts` so client components can import them.
 *
 * The auth server lives in the API project, so the incoming cookie header is
 * forwarded rather than re-deriving a session here.
 */
export async function getRecurrentTransactions(): Promise<RecurrencesResponse> {
  const cookie = (await headers()).get("cookie");

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/recurrent-transactions`,
    {
      headers: cookie ? { cookie } : undefined,
      // Per-user, per-request data; never serve it from the cache.
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(`Failed to load recurrent transactions (${response.status})`);
  }

  return (await response.json()) as RecurrencesResponse;
}
