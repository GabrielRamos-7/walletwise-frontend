/**
 * PT-BR labels for the API's Prisma enums. The API returns raw enum members;
 * everything the user sees goes through these maps.
 */

export const TRANSACTION_CATEGORIES = [
  "HOUSING",
  "HEALTH",
  "FOOD",
  "ENTERTAINEMENT",
  "UTILITY",
  "SALARY",
  "EDUCATION",
  "OTHER",
  // Appended last to match schema.prisma: the goal colour ramp indexes
  // categories by position, so inserting mid-list would re-colour the others.
  "GOALS",
  "BANK_TRANSFER",
] as const;

export type TransactionCategory = (typeof TRANSACTION_CATEGORIES)[number];

/**
 * The categories a user can pick by hand. Both exclusions are set by the form
 * from the transaction's own shape — GOALS by a goal contribution and
 * BANK_TRANSFER by a transfer — so offering them here would let a category
 * claim a link the transaction does not have.
 */
export const SELECTABLE_TRANSACTION_CATEGORIES = TRANSACTION_CATEGORIES.filter(
  (category) => category !== "GOALS" && category !== "BANK_TRANSFER",
);

/** Note the schema's spelling of ENTERTAINEMENT — matched deliberately. */
export const categoryLabels: Record<TransactionCategory, string> = {
  HOUSING: "Moradia",
  HEALTH: "Saúde",
  FOOD: "Alimentação",
  ENTERTAINEMENT: "Entretenimento",
  UTILITY: "Contas",
  SALARY: "Salário",
  EDUCATION: "Educação",
  OTHER: "Outros",
  GOALS: "Metas",
  BANK_TRANSFER: "Transferência",
};

export const PAYMENT_METHODS = [
  "PIX",
  "CREDIT_CARD",
  "DEBIT_CARD",
  "BANK_TRANSFER",
  "BOLETO",
  // Appended last to match schema.prisma.
  "GOAL_TRANSFER",
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

/**
 * The methods a user can pick by hand. GOAL_TRANSFER is excluded: it is set by
 * the goal contribution form, and offering it on an ordinary transaction would
 * let money be labelled as a goal move without being linked to one.
 */
export const SELECTABLE_PAYMENT_METHODS = PAYMENT_METHODS.filter(
  (method) => method !== "GOAL_TRANSFER",
);

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  PIX: "Pix",
  CREDIT_CARD: "Cartão de crédito",
  DEBIT_CARD: "Débito automático",
  BANK_TRANSFER: "Transferência",
  BOLETO: "Boleto",
  GOAL_TRANSFER: "Transferência para metas",
};

export const TRANSACTION_TYPES = [
  "DEPOSIT",
  "EXPENSE",
  "INVESTMENT",
  // A move between two of the user's own accounts. It carries a
  // receivingAccountId and is neither income nor expense, so the summary and
  // the dashboard charts leave it out.
  "BANK_TRANSFER",
] as const;

export type TransactionType = (typeof TRANSACTION_TYPES)[number];

export const transactionTypeLabels: Record<TransactionType, string> = {
  EXPENSE: "Despesa",
  INVESTMENT: "Investimento",
  DEPOSIT: "Depósito",
  BANK_TRANSFER: "Transferência",
};

/** How often a recurrent transaction repeats. */
export const RECURRENCE_FREQUENCIES = ["MONTHLY", "ANNUALLY"] as const;

export type RecurrenceFrequency = (typeof RECURRENCE_FREQUENCIES)[number];

export const recurrenceFrequencyLabels: Record<RecurrenceFrequency, string> = {
  MONTHLY: "Mensal",
  ANNUALLY: "Anual",
};

/**
 * The types that can repeat, and the type the recurrence rule is saved under.
 * The rows it generates come back as the plain type.
 */
export const RECURRENT_TYPE_FOR: Partial<
  Record<TransactionType, "RECURRENT_DEPOSIT" | "RECURRENT_EXPENSE">
> = {
  DEPOSIT: "RECURRENT_DEPOSIT",
  EXPENSE: "RECURRENT_EXPENSE",
};

/** A recurrence rule's own types, in the same Depósito-first order as above. */
export const RECURRENT_TYPES = ["RECURRENT_DEPOSIT", "RECURRENT_EXPENSE"] as const;

export type RecurrentType = (typeof RECURRENT_TYPES)[number];

export const recurrentTypeLabels: Record<RecurrentType, string> = {
  RECURRENT_DEPOSIT: "Depósito",
  RECURRENT_EXPENSE: "Despesa",
};

export const accountTypeLabels: Record<string, string> = {
  CHECKING: "Conta corrente",
  SAVINGS: "Poupança",
  CREDIT_CARD: "Cartão de crédito",
  INVESTMENT: "Investimentos",
  CASH: "Dinheiro",
  OTHER: "Outros",
};
