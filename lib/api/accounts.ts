import { headers } from "next/headers";

export type Account = {
  id: string;
  name: string;
  type: string;
  institution: string | null;
  balance: string;
};

/**
 * The user's accounts. Anything that records money leaving an account needs
 * this list — the goal contribution form, for one.
 */
export async function getAccounts(): Promise<Account[]> {
  const cookie = (await headers()).get("cookie");

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/accounts`,
    {
      headers: cookie ? { cookie } : undefined,
      // Per-user, per-request data; never serve it from the cache.
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(`Failed to load accounts (${response.status})`);
  }

  return (await response.json()) as Account[];
}
