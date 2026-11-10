"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

/**
 * Keeps the user's stored time zone in step with the browser's. The API reads
 * "today" - what is due, what is overdue, the current month - in that zone,
 * so a user who travels or signs up elsewhere gets their own day.
 *
 * Renders nothing. On a change it saves the new zone and refreshes, so the
 * server-rendered data is recomputed for it straight away.
 */
export function TimeZoneSync({ stored }: { stored: string | null | undefined }) {
  const router = useRouter();

  useEffect(() => {
    const browser = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!browser || browser === stored) return;

    authClient.updateUser({ timeZone: browser }).then(({ error }) => {
      if (!error) router.refresh();
    });
  }, [stored, router]);

  return null;
}
