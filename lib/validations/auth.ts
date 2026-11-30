import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Informe um e-mail válido."),
  // Only "required": accounts created before the password rules still log in.
  password: z.string().min(1, "Informe sua senha."),
});

export type LoginValues = z.infer<typeof loginSchema>;

// Keep in sync with finance-app-api/lib/password-policy.ts.
const PASSWORD_MAX_LENGTH = 128;

/** Mirrors the API's password policy; shown live as a checklist under the field. */
export const PASSWORD_RULES = [
  {
    id: "length",
    label: "Pelo menos 8 caracteres",
    message: "A senha deve ter pelo menos 8 caracteres.",
    test: (pw: string) => pw.length >= 8,
  },
  {
    id: "uppercase",
    label: "Uma letra maiúscula",
    message: "A senha deve ter pelo menos uma letra maiúscula.",
    test: (pw: string) => /[A-Z]/.test(pw),
  },
  {
    id: "number",
    label: "Um número",
    message: "A senha deve ter pelo menos um número.",
    test: (pw: string) => /\d/.test(pw),
  },
  {
    id: "max-length",
    label: `No máximo ${PASSWORD_MAX_LENGTH} caracteres`,
    message: `A senha deve ter no máximo ${PASSWORD_MAX_LENGTH} caracteres.`,
    test: (pw: string) => pw.length <= PASSWORD_MAX_LENGTH,
  },
] as const;

export const passwordSchema = PASSWORD_RULES.reduce(
  (schema, rule) => schema.refine(rule.test, rule.message),
  z.string(),
);

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Informe seu nome completo."),
    email: z.email("Informe um e-mail válido."),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Confirme sua senha."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });

export type RegisterValues = z.infer<typeof registerSchema>;

export const resetEmailSchema = z
  .string()
  .trim()
  .min(1, "Informe seu e-mail.")
  .pipe(z.email("Digite um e-mail válido."));
