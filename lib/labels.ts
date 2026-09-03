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
] as const;

export type TransactionCategory = (typeof TRANSACTION_CATEGORIES)[number];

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
};

export const PAYMENT_METHODS = [
  "PIX",
  "CREDIT_CARD",
  "DEBIT_CARD",
  "BANK_TRANSFER",
  "BOLETO",
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  PIX: "Pix",
  CREDIT_CARD: "Cartão de crédito",
  DEBIT_CARD: "Débito automático",
  BANK_TRANSFER: "Transferência",
  BOLETO: "Boleto",
};

export const TRANSACTION_TYPES = ["EXPENSE", "INVESTMENT", "DEPOSIT"] as const;

export type TransactionType = (typeof TRANSACTION_TYPES)[number];

export const transactionTypeLabels: Record<TransactionType, string> = {
  EXPENSE: "Despesa",
  INVESTMENT: "Investimento",
  DEPOSIT: "Depósito",
};

export const accountTypeLabels: Record<string, string> = {
  CHECKING: "Conta corrente",
  SAVINGS: "Poupança",
  CREDIT_CARD: "Cartão de crédito",
  INVESTMENT: "Investimentos",
  CASH: "Dinheiro",
  OTHER: "Outros",
};
