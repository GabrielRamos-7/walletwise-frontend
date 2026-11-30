// better-auth error codes → the copy shown in the auth screens.
const MESSAGES: Record<string, string> = {
  INVALID_OTP: "Código incorreto. Confira o e-mail e tente novamente.",
  OTP_EXPIRED: "Código expirado. Solicite um novo código.",
  TOO_MANY_ATTEMPTS: "Muitas tentativas. Solicite um novo código.",
  PASSWORD_REUSED: "Escolha uma senha diferente da atual.",
  EMAIL_NOT_VERIFIED: "Confirme seu e-mail para entrar.",
  INVALID_EMAIL_OR_PASSWORD: "E-mail ou senha incorretos.",
  USER_NOT_FOUND: "Código incorreto. Confira o e-mail e tente novamente.",
};

type AuthError = { code?: string | undefined; message?: string | undefined; status?: number | undefined };

export function authErrorMessage(error: AuthError, fallback: string): string {
  if (error.status === 429) return "Muitas tentativas. Aguarde um instante e tente novamente.";
  if (error.code && MESSAGES[error.code]) return MESSAGES[error.code];
  // PASSWORD_TOO_WEAK already carries a Portuguese message from the API.
  if (error.code === "PASSWORD_TOO_WEAK" && error.message) return error.message;
  return fallback;
}

/** Codes after which the current code can't be used again. */
export function isCodeSpent(error: AuthError): boolean {
  return error.code === "OTP_EXPIRED" || error.code === "TOO_MANY_ATTEMPTS";
}

/** "mariana.aleixo@gmail.com" → "ma•••••@gmail.com": first 2 chars + up to 5 dots + domain. */
export function maskEmail(email: string): string {
  const [local = "", domain] = email.split("@");
  if (!domain) return email;
  const shown = local.length <= 2
    ? `${local.slice(0, 1)}•`
    : `${local.slice(0, 2)}${"•".repeat(Math.min(local.length - 2, 5))}`;
  return `${shown}@${domain}`;
}
