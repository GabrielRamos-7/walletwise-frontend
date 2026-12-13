import { headers } from "next/headers";
import type { TransactionCategory } from "../labels";
import type { TransactionRow } from "./transactions";

/** Decimal columns cross the wire as strings — same convention as the
 *  transactions endpoint. */
export type DashboardAccount = {
  id: string;
  name: string;
  type: string;
  institution: string | null;
  balance: string;
};

/**
 * One point on the cash-flow chart. `month` is the truncated bucket and holds a
 * day in daily mode despite the name — the column is aliased that way so both
 * granularities return the same shape.
 */
export type ChartBucket = {
  month: string;
  income: string;
  expenses: string;
  total: string;
};

export type CategorySum = {
  category: TransactionCategory;
  _sum: { amount: string | null };
};

/** `categoryPercentage` is a 0–1 ratio, not a percentage. */
export type CategoryPercentage = {
  categoryName: TransactionCategory;
  categoryPercentage: string;
};

export type DashboardResponse = {
  accounts: DashboardAccount[];
  chartTransactions: ChartBucket[];
  categories: CategorySum[];
  percentagePerCategory: CategoryPercentage[];
  transactions: TransactionRow[];
  /** The calendar month happening now — not the chart anchors, which the user
   *  can page away from. Both follow the selected account. */
  currentMonthEarnings: string;
  currentMonthExpenses: string;
  /** Recurrent expense occurrences later this month not generated yet. */
  pendingRecurrentExpenses: number;
};

/**
 * Fetches the dashboard for the signed-in user. Forwards the incoming cookie
 * header because the auth server lives in the API project — same approach as
 * `getTransactions` and `lib/get-session.ts`.
 */
export async function getDashboard(
  query: URLSearchParams,
): Promise<DashboardResponse> {
  const cookie = (await headers()).get("cookie");

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/dashboard?${query}`,
    {
      headers: cookie ? { cookie } : undefined,
      // Per-user, per-request data; never serve it from the cache.
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(`Failed to load dashboard (${response.status})`);
  }

  return (await response.json()) as DashboardResponse;
}
