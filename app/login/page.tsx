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
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { FieldError } from "@/components/field-error";
import { AuthHeading, AuthShell } from "@/components/auth/auth-shell";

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

  const [showPassword, setShowPassword] = useState(false);

  return (
    <AuthShell>
      <section className="view gap-[36px]">
        <AuthHeading title="Bem-vindo">
          Entre na sua conta para acompanhar suas finanças, organizar
          transações e manter seus objetivos em dia.
        </AuthHeading>

        {/* noValidate: react-hook-form + zod own the validation and messages,
            so the browser's native bubbles would only get in the way. */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-[32px]"
        >
          {/* Fields */}
          <div className="flex flex-col gap-[16px]">
            <div className="flex flex-col gap-[8px]">
              <label htmlFor="email" className="lbl">
                E-mail
              </label>
              <div className="f-wrap">
                <Mail className="f-ic" size={18} aria-hidden />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  placeholder="voce@exemplo.com"
                  {...register("email")}
                  className="f-input"
                />
              </div>
              <FieldError id="email-error" message={errors.email?.message} />
            </div>

            <div className="flex flex-col gap-[8px]">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="lbl">
                  Senha
                </label>
                <Link href="/esqueceu-senha" className="link text-[12px]">
                  Esqueceu a senha?
                </Link>
              </div>
              <div className="f-wrap">
                <Lock className="f-ic" size={18} aria-hidden />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  aria-invalid={!!errors.password}
                  aria-describedby={
                    errors.password ? "password-error" : undefined
                  }
                  placeholder="••••••••"
                  {...register("password")}
                  className="f-input !pr-14"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute top-1/2 right-2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-gray-500 transition-colors hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff size={18} aria-hidden />
                  ) : (
                    <Eye size={18} aria-hidden />
                  )}
                </button>
              </div>
              <FieldError
                id="password-error"
                message={errors.password?.message}
              />
            </div>

            {formError && (
              <p role="alert" className="f-err">
                {formError}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-[18px]">
            <button
              type="submit"
              disabled={pending}
              data-ripple
              className="shiny-cta full focus:outline-none"
            >
              <span className="font-geist">
                {isSubmitting ? "Entrando..." : "Entrar"}
              </span>
              {!isSubmitting && <ArrowRight size={18} aria-hidden />}
            </button>

            <div className="flex items-center gap-[12px]">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-white/15" />
              <span className="text-[12px] font-semibold text-gray-500">ou</span>
              <span className="h-px flex-1 bg-gradient-to-l from-transparent to-white/15" />
            </div>

            <button
              type="button"
              onClick={handleGoogle}
              disabled={pending}
              data-ripple
              className="btn-ghost"
            >
              <GoogleIcon />
              Entrar com Google
            </button>
          </div>
        </form>

        {/* Footer */}
        <p className="text-[14px] text-gray-400">
          Ainda não tem uma conta?{" "}
          <Link href="/register" className="link !font-bold !text-white">
            Criar conta
          </Link>
        </p>
      </section>
    </AuthShell>
  );
}
