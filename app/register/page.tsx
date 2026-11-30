"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-errors";
import { registerSchema, type RegisterValues } from "@/lib/validations/auth";
import { GoogleIcon } from "@/components/google-icon";
import { FieldError } from "@/components/field-error";
import { PasswordRules } from "@/components/auth/password-rules";

export default function Register() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [googlePending, setGooglePending] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const pending = isSubmitting || googlePending;
  const password = useWatch({ control, name: "password" });

  async function onSubmit(values: RegisterValues) {
    setFormError(null);

    const { error } = await authClient.signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
    });

    if (error) {
      setFormError(
        authErrorMessage(error, "Não foi possível criar a conta. Tente novamente."),
      );
      return;
    }

    // Sign-up doesn't sign in: the account is activated by the code just
    // e-mailed. An e-mail that's already registered gets the same response.
    router.push(`/verificar-email?email=${encodeURIComponent(values.email)}`);
  }

  async function handleGoogle() {
    setFormError(null);
    setGooglePending(true);

    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/",
    });

    if (error) {
      setFormError(
        error.message ?? "Não foi possível criar a conta. Tente novamente.",
      );
      setGooglePending(false);
    }
  }

  return (
    <div className="font-mulish grid min-h-screen grid-cols-1 bg-ww-bg lg:grid-cols-[minmax(560px,46%)_1fr]">
      {/* Left: form. Keeps vertical padding at every breakpoint so the taller
          signup form scrolls with breathing room instead of hitting the edges. */}
      <div className="flex flex-col items-center justify-center px-6 py-12 sm:px-12 lg:px-[100px]">
        <div className="flex w-full max-w-[420px] flex-col gap-7">
          {/* Logo lockup */}
          <div className="flex items-center">
            <span className="text-[27px] tracking-[-0.02em]">
              <span className="font-bold text-ww-text">wallet</span>
              <span className="font-normal text-ww-muted">wise</span>
            </span>
          </div>

          {/* Heading */}
          <div className="flex flex-col gap-3.5">
            <h1 className="text-[36px] font-extrabold leading-[1.05] tracking-[-0.03em] text-ww-text">
              Criar conta
            </h1>
            <p className="text-[15px] leading-[1.55] text-ww-muted">
              Cadastre-se para acompanhar suas finanças, organizar transações e
              manter seus objetivos em dia.
            </p>
          </div>

          {/* noValidate: react-hook-form + zod own the validation and messages,
              so the browser's native bubbles would only get in the way. */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="flex flex-col gap-7"
          >
            {/* Fields */}
            <div className="flex flex-col gap-3.5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="name"
                  className="text-[13px] font-semibold text-ww-label"
                >
                  Nome
                </label>
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  placeholder="Seu nome"
                  {...register("name")}
                  className="w-full rounded-[12px] border border-ww-border bg-ww-surface px-[18px] py-3 text-[15px] text-ww-text placeholder:text-ww-placeholder focus:border-ww-accent focus:outline-none aria-invalid:border-red-400"
                />
                <FieldError id="name-error" message={errors.name?.message} />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="email"
                  className="text-[13px] font-semibold text-ww-label"
                >
                  E-mail
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  placeholder="voce@exemplo.com"
                  {...register("email")}
                  className="w-full rounded-[12px] border border-ww-border bg-ww-surface px-[18px] py-3 text-[15px] text-ww-text placeholder:text-ww-placeholder focus:border-ww-accent focus:outline-none aria-invalid:border-red-400"
                />
                <FieldError id="email-error" message={errors.email?.message} />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="password"
                  className="text-[13px] font-semibold text-ww-label"
                >
                  Senha
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  aria-invalid={!!errors.password}
                  aria-describedby={
                    errors.password
                      ? "password-error password-rules"
                      : "password-rules"
                  }
                  placeholder="••••••••"
                  {...register("password")}
                  className="w-full rounded-[12px] border border-ww-border bg-ww-surface px-[18px] py-3 text-[15px] text-ww-text placeholder:text-ww-placeholder focus:border-ww-accent focus:outline-none aria-invalid:border-red-400"
                />
                <FieldError
                  id="password-error"
                  message={errors.password?.message}
                />
                <PasswordRules id="password-rules" password={password} />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="confirmPassword"
                  className="text-[13px] font-semibold text-ww-label"
                >
                  Confirmar senha
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  aria-invalid={!!errors.confirmPassword}
                  aria-describedby={
                    errors.confirmPassword ? "confirmPassword-error" : undefined
                  }
                  placeholder="••••••••"
                  {...register("confirmPassword")}
                  className="w-full rounded-[12px] border border-ww-border bg-ww-surface px-[18px] py-3 text-[15px] text-ww-text placeholder:text-ww-placeholder focus:border-ww-accent focus:outline-none aria-invalid:border-red-400"
                />
                <FieldError
                  id="confirmPassword-error"
                  message={errors.confirmPassword?.message}
                />
              </div>

              {formError && (
                <p role="alert" className="text-[13px] text-red-400">
                  {formError}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3.5">
              <button
                type="submit"
                disabled={pending}
                className="w-full rounded-[12px] bg-ww-accent p-3.5 text-[15px] font-bold text-ww-on-accent hover:bg-ww-accent-hover disabled:opacity-60"
              >
                {isSubmitting ? "Criando conta..." : "Criar conta"}
              </button>

              <div className="flex items-center gap-[12px]">
                <span className="h-px flex-1 bg-ww-divider" />
                <span className="text-[12px] font-semibold text-ww-meta">ou</span>
                <span className="h-px flex-1 bg-ww-divider" />
              </div>

              <button
                type="button"
                onClick={handleGoogle}
                disabled={pending}
                className="flex w-full items-center justify-center gap-3 rounded-[12px] border border-ww-border bg-ww-surface p-3.5 text-[15px] font-bold text-ww-text hover:border-ww-border-hover disabled:opacity-60"
              >
                <GoogleIcon />
                Criar conta com Google
              </button>
            </div>
          </form>

          {/* Footer */}
          <p className="text-[14px] text-ww-muted">
            Já tem uma conta?{" "}
            <Link href="/login" className="font-bold text-ww-text">
              Entrar
            </Link>
          </p>
        </div>
      </div>

      {/* Right: image panel placeholder */}
      <div className="hidden items-end bg-ww-panel p-[48px] lg:flex">
        <span className="text-[12px] font-bold uppercase tracking-[0.14em] text-ww-muted-2">
          Imagem
        </span>
      </div>
    </div>
  );
}
