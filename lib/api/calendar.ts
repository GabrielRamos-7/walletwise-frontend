import { headers } from "next/headers";
import type { CalendarResponse } from "../calendar";

/**
 * Server-only: one month of the Calendário. The shared types live in
 * `lib/calendar.ts` so client components can import them.
 */
export async function getCalendar(month: string): Promise<CalendarResponse> {
  const cookie = (await headers()).get("cookie");

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/calendar?month=${month}`,
    {
      headers: cookie ? { cookie } : undefined,
      // Per-user, per-request data; never serve it from the cache.
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(`Failed to load the calendar (${response.status})`);
  }

  return (await response.json()) as CalendarResponse;
}
