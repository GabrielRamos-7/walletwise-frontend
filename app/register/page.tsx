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
import { ArrowRight, Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { FieldError } from "@/components/field-error";
import { AuthHeading, AuthShell } from "@/components/auth/auth-shell";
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

  const [showPassword, setShowPassword] = useState(false);

  return (
    <AuthShell>
      <section className="view gap-[26px]">
        <AuthHeading title="Criar conta">
          Cadastre-se para acompanhar suas finanças, organizar transações e
          manter seus objetivos em dia.
        </AuthHeading>

        {/* noValidate: react-hook-form + zod own the validation and messages,
            so the browser's native bubbles would only get in the way. */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-[24px]"
        >
          {/* Fields */}
          <div className="flex flex-col gap-[14px]">
            <div className="flex flex-col gap-[6px]">
              <label htmlFor="name" className="lbl">
                Nome
              </label>
              <div className="f-wrap">
                <User className="f-ic" size={18} aria-hidden />
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  placeholder="Seu nome"
                  {...register("name")}
                  className="f-input"
                />
              </div>
              <FieldError id="name-error" message={errors.name?.message} />
            </div>

            <div className="flex flex-col gap-[6px]">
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

            <div className="flex flex-col gap-[6px]">
              <label htmlFor="password" className="lbl">
                Senha
              </label>
              <div className="f-wrap">
                <Lock className="f-ic" size={18} aria-hidden />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  aria-invalid={!!errors.password}
                  aria-describedby={
                    errors.password
                      ? "password-error password-rules"
                      : "password-rules"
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
              <PasswordRules id="password-rules" password={password} />
            </div>

            <div className="flex flex-col gap-[6px]">
              <label htmlFor="confirmPassword" className="lbl">
                Confirmar senha
              </label>
              <div className="f-wrap">
                <Lock className="f-ic" size={18} aria-hidden />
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
                  className="f-input"
                />
              </div>
              <FieldError
                id="confirmPassword-error"
                message={errors.confirmPassword?.message}
              />
            </div>

            {formError && (
              <p role="alert" className="f-err">
                {formError}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-[16px]">
            <button
              type="submit"
              disabled={pending}
              data-ripple
              className="shiny-cta full focus:outline-none"
            >
              <span className="font-geist">
                {isSubmitting ? "Criando conta..." : "Criar conta"}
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
              Criar conta com Google
            </button>
          </div>
        </form>

        {/* Footer */}
        <p className="text-[14px] text-gray-400">
          Já tem uma conta?{" "}
          <Link href="/login" className="link !font-bold !text-white">
            Entrar
          </Link>
        </p>
      </section>
    </AuthShell>
  );
}
