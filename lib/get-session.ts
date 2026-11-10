import { headers } from "next/headers";

export type Session = {
  user: {
    id: string;
    name: string;
    email: string;
    image?: string | null;
    /** IANA zone the API reads the user's "today" in. */
    timeZone?: string | null;
  };
};

/**
 * Reads the current session on the server.
 *
 * The auth server lives in the separate API project, so we forward the
 * incoming cookie header to it rather than calling better-auth directly.
 * Cookies ignore port, so the cookie set by localhost:5000 is present on
 * requests to localhost:3000.
 */
export async function getSession(): Promise<Session | null> {
  const cookie = (await headers()).get("cookie");
  if (!cookie) return null;

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/auth/get-session`,
    {
      headers: { cookie },
      // Session state is per-request; never serve it from the cache.
      cache: "no-store",
    },
  );

  if (!response.ok) return null;

  return (await response.json()) as Session | null;
}
