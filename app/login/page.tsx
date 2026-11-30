"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-errors";
import { loginSchema, type LoginValues } from "@/lib/validations/auth";
import { GoogleIcon } from "@/components/google-icon";
import { FieldError } from "@/components/field-error";

export default function Login() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [googlePending, setGooglePending] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const pending = isSubmitting || googlePending;

  async function onSubmit(values: LoginValues) {
    setFormError(null);

    const { error } = await authClient.signIn.email({
      email: values.email,
      password: values.password,
      callbackURL: "/",
    });

    if (error?.code === "EMAIL_NOT_VERIFIED" || error?.status === 403) {
      // The API has just e-mailed a fresh code for this account.
      router.push(`/verificar-email?email=${encodeURIComponent(values.email)}`);
      return;
    }

    if (error) {
      setFormError(authErrorMessage(error, "Não foi possível entrar. Tente novamente."));
    }
  }

  async function handleGoogle() {
    setFormError(null);
    setGooglePending(true);

    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/",
    });

    if (error) {
      setFormError(error.message ?? "Não foi possível entrar. Tente novamente.");
      setGooglePending(false);
    }
  }

  return (
    <div className="font-mulish grid min-h-screen grid-cols-1 bg-ww-bg lg:grid-cols-[minmax(560px,46%)_1fr]">
      {/* Left: form */}
      <div className="flex flex-col items-center justify-center px-6 py-16 sm:px-12 lg:px-[100px] lg:py-0">
        <div className="flex w-full max-w-[420px] flex-col gap-[40px]">
          {/* Logo lockup */}
          <div className="flex items-center">
            <span className="text-[27px] tracking-[-0.02em]">
              <span className="font-bold text-ww-text">wallet</span>
              <span className="font-normal text-ww-muted">wise</span>
            </span>
          </div>

          {/* Heading */}
          <div className="flex flex-col gap-[22px]">
            <h1 className="text-[44px] font-extrabold leading-[1.05] tracking-[-0.03em] text-ww-text">
              Bem-vindo
            </h1>
            <p className="text-[16px] leading-[1.62] text-ww-muted">
              Entre na sua conta para acompanhar suas finanças, organizar
              transações e manter seus objetivos em dia.
            </p>
          </div>

          {/* noValidate: react-hook-form + zod own the validation and messages,
              so the browser's native bubbles would only get in the way. */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="flex flex-col gap-[40px]"
          >
            {/* Fields */}
            <div className="flex flex-col gap-[16px]">
              <div className="flex flex-col gap-[8px]">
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
                  className="w-full rounded-[12px] border border-ww-border bg-ww-surface px-[18px] py-[16px] text-[15px] text-ww-text placeholder:text-ww-placeholder focus:border-ww-accent focus:outline-none aria-invalid:border-red-400"
                />
                <FieldError id="email-error" message={errors.email?.message} />
              </div>

              <div className="flex flex-col gap-[8px]">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-[13px] font-semibold text-ww-label"
                  >
                    Senha
                  </label>
                  <Link
                    href="/esqueceu-senha"
                    className="text-[12px] font-semibold text-ww-accent hover:text-ww-accent-hover"
                  >
                    Esqueceu a senha?
                  </Link>
                </div>
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  aria-invalid={!!errors.password}
                  aria-describedby={
                    errors.password ? "password-error" : undefined
                  }
                  placeholder="••••••••"
                  {...register("password")}
                  className="w-full rounded-[12px] border border-ww-border bg-ww-surface px-[18px] py-[16px] text-[15px] text-ww-text placeholder:text-ww-placeholder focus:border-ww-accent focus:outline-none aria-invalid:border-red-400"
                />
                <FieldError
                  id="password-error"
                  message={errors.password?.message}
                />
              </div>

              {formError && (
                <p role="alert" className="text-[13px] text-red-400">
                  {formError}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-[18px]">
              <button
                type="submit"
                disabled={pending}
                className="w-full rounded-[12px] bg-ww-accent p-[17px] text-[15px] font-bold text-ww-on-accent hover:bg-ww-accent-hover disabled:opacity-60"
              >
                {isSubmitting ? "Entrando..." : "Entrar"}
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
                className="flex w-full items-center justify-center gap-[12px] rounded-[12px] border border-ww-border bg-ww-surface p-[20px] text-[16px] font-bold text-ww-text hover:border-ww-border-hover disabled:opacity-60"
              >
                <GoogleIcon />
                Entrar com Google
              </button>
            </div>
          </form>

          {/* Footer */}
          <p className="text-[14px] text-ww-muted">
            Ainda não tem uma conta?{" "}
            <Link href="/register" className="font-bold text-ww-text">
              Criar conta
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
