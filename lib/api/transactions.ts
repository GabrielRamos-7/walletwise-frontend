import { headers } from "next/headers";
import type {
  PaymentMethod,
  TransactionCategory,
  TransactionType,
} from "../labels";

/** Decimal columns cross the wire as strings, so amounts arrive as strings. */
export type TransactionRow = {
  id: string;
  accountId: string;
  /** Set only on a BANK_TRANSFER: the account the money lands in. */
  receivingAccountId: string | null;
  name: string;
  type: TransactionType;
  amount: string;
  category: TransactionCategory;
  paymentMethod: PaymentMethod;
  date: string;
  /** Set when a recurrence generated the row. Only the transactions view
   *  sends it; the dashboard and goal ledgers leave it out. */
  recurrentTransactionId?: string | null;
};

export type AccountSummary = {
  id: string;
  name: string;
  type: string;
  institution: string | null;
};

/**
 * `*Change` values are ratios, not percentages, and are `null` whenever the
 * comparison is undefined: a slider or range window (no like-for-like baseline)
 * or a baseline of zero.
 */
export type TransactionsSummary = {
  earnings: string;
  expenses: string;
  total: string;
  earningsChange: string | null;
  expensesChange: string | null;
  totalChange: string | null;
};

export type TransactionsResponse = {
  accounts: AccountSummary[];
  transactions: TransactionRow[];
  summary: TransactionsSummary;
};

/**
 * Fetches the transactions view for the signed-in user.
 *
 * The auth server lives in the API project, so the incoming cookie header is
 * forwarded rather than re-deriving a session here — same approach as
 * `lib/get-session.ts`, and for the same reason.
 */
export async function getTransactions(
  query: URLSearchParams,
): Promise<TransactionsResponse> {
  const cookie = (await headers()).get("cookie");

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/transactions?${query}`,
    {
      headers: cookie ? { cookie } : undefined,
      // Per-user, per-request data; never serve it from the cache.
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(`Failed to load transactions (${response.status})`);
  }

  return (await response.json()) as TransactionsResponse;
}
