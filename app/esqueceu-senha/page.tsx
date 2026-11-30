"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage, isCodeSpent, maskEmail } from "@/lib/auth-errors";
import { PASSWORD_RULES, resetEmailSchema } from "@/lib/validations/auth";
import {
  AuthHeading,
  AuthShell,
  authInputClass,
  authLinkClass,
  authPrimaryButtonClass,
} from "@/components/auth/auth-shell";
import { StepProgress } from "@/components/auth/step-progress";
import { PasswordRules } from "@/components/auth/password-rules";
import { ResendCode } from "@/components/auth/resend-code";
import { emptyCode, OtpInput, type OtpInputHandle } from "@/components/auth/otp-input";

type Step = 0 | 1 | 2 | 3; // email, code, password, done

const SEND_FAILED = "Não foi possível enviar o código. Tente novamente.";

export default function ForgotPassword() {
  const [step, setStep] = useState<Step>(0);
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");

  const [code, setCode] = useState(emptyCode);
  const [codeError, setCodeError] = useState("");
  const otpRef = useRef<OtpInputHandle>(null);

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  const normalizedEmail = email.trim();

  function goToCode(error = "") {
    setCode(emptyCode());
    setCodeError(error);
    setStep(1);
  }

  async function submitEmail(e: FormEvent) {
    e.preventDefault();
    if (loading) return;

    const parsed = resetEmailSchema.safeParse(email);
    if (!parsed.success) {
      setEmailError(parsed.error.issues[0]?.message ?? "Digite um e-mail válido.");
      return;
    }

    setLoading(true);
    // The API answers the same whether or not an account exists, so any
    // well-formed e-mail moves on to the code step.
    const { error } = await authClient.emailOtp.requestPasswordReset({ email: parsed.data });
    setLoading(false);

    if (error) {
      setEmailError(authErrorMessage(error, SEND_FAILED));
      return;
    }
    goToCode();
  }

  async function resendCode() {
    const { error } = await authClient.emailOtp.requestPasswordReset({ email: normalizedEmail });
    if (error) {
      setCodeError(authErrorMessage(error, SEND_FAILED));
      return false;
    }
    setCode(emptyCode());
    setCodeError("");
    otpRef.current?.focus(0);
    return true;
  }

  async function verifyCode(otp: string) {
    if (loading) return;
    setLoading(true);
    const { error } = await authClient.emailOtp.checkVerificationOtp({
      email: normalizedEmail,
      type: "forget-password",
      otp,
    });
    setLoading(false);

    if (error) {
      setCodeError(
        authErrorMessage(error, "Código incorreto. Confira o e-mail e tente novamente."),
      );
      otpRef.current?.focus(isCodeSpent(error) ? 0 : 5);
      return;
    }
    setStep(2);
  }

  const codeFull = code.every(Boolean);
  const rulesMet = PASSWORD_RULES.every((rule) => rule.test(password));
  const mismatch = confirm.length > 0 && password !== confirm;
  const passwordValid = rulesMet && password === confirm;

  async function submitPassword(e: FormEvent) {
    e.preventDefault();
    if (!passwordValid || loading) return;

    setLoading(true);
    const { error } = await authClient.emailOtp.resetPassword({
      email: normalizedEmail,
      otp: code.join(""),
      password,
    });
    setLoading(false);

    if (!error) {
      setStep(3);
      return;
    }
    // A code that expired (or ran out of attempts) meanwhile can't be reused:
    // send the user back to request a new one.
    if (isCodeSpent(error) || error.code === "INVALID_OTP") {
      goToCode(authErrorMessage(error, "Código incorreto. Confira o e-mail e tente novamente."));
      return;
    }
    setPasswordError(authErrorMessage(error, "Não foi possível redefinir a senha. Tente novamente."));
  }

  return (
    <AuthShell aside={step < 3 ? <StepProgress step={step} /> : null}>
      {step === 0 && (
        <form onSubmit={submitEmail} noValidate className="flex flex-col gap-[40px]">
          <AuthHeading title="Esqueceu a senha?">
            Informe o e-mail da sua conta. Enviaremos um código de 6 dígitos
            para você criar uma nova senha.
          </AuthHeading>

          <div className="flex flex-col gap-[8px]">
            <label htmlFor="reset-email" className="text-[13px] font-semibold text-ww-label">
              E-mail
            </label>
            <input
              id="reset-email"
              type="email"
              autoComplete="email"
              autoFocus
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailError("");
              }}
              aria-invalid={!!emailError}
              aria-describedby={emailError ? "reset-email-error" : undefined}
              className={authInputClass}
            />
            {emailError && (
              <p id="reset-email-error" role="alert" className="text-[13px] font-semibold text-red-400">
                {emailError}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-[22px]">
            <button
              type="submit"
              disabled={loading}
              className={`${authPrimaryButtonClass} ${loading ? "opacity-60!" : ""}`}
            >
              {loading ? "Enviando…" : "Enviar código"}
            </button>
            <Link href="/login" className={`self-center text-[14px] ${authLinkClass}`}>
              Voltar para o login
            </Link>
          </div>
        </form>
      )}

      {step === 1 && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (codeFull) verifyCode(code.join(""));
          }}
          noValidate
          className="flex flex-col gap-[40px]"
        >
          <AuthHeading title="Verifique seu e-mail">
            Enviamos um código para{" "}
            <span className="font-bold text-ww-text">{maskEmail(normalizedEmail)}</span>.
            Ele expira em 10 minutos.
          </AuthHeading>

          <div className="flex flex-col gap-[10px]">
            <div className="flex items-baseline justify-between">
              <label htmlFor="reset-code-0" className="text-[13px] font-semibold text-ww-label">
                Código
              </label>
              <button
                type="button"
                onClick={() => {
                  setEmailError("");
                  setStep(0);
                }}
                className="text-[12px] font-semibold text-ww-accent hover:text-ww-accent-hover"
              >
                Alterar e-mail
              </button>
            </div>
            <OtpInput
              ref={otpRef}
              id="reset-code"
              autoFocus
              value={code}
              onChange={(next) => {
                setCode(next);
                setCodeError("");
              }}
              onComplete={verifyCode}
              invalid={!!codeError}
              describedBy={codeError ? "reset-code-error" : undefined}
            />
            {codeError && (
              <p id="reset-code-error" role="alert" className="text-[13px] font-semibold text-red-400">
                {codeError}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-[22px]">
            <button
              type="submit"
              disabled={!codeFull || loading}
              className={`${authPrimaryButtonClass} ${loading ? "opacity-60!" : ""}`}
            >
              {loading ? "Verificando…" : "Verificar código"}
            </button>
            <ResendCode onResend={resendCode} />
          </div>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={submitPassword} noValidate className="flex flex-col gap-[40px]">
          <AuthHeading title="Crie uma nova senha">
            Escolha uma senha diferente das que você já usou.
          </AuthHeading>

          <div className="flex flex-col gap-[16px]">
            <div className="flex flex-col gap-[8px]">
              <label htmlFor="new-password" className="text-[13px] font-semibold text-ww-label">
                Nova senha
              </label>
              <div className="relative">
                <input
                  id="new-password"
                  type={show ? "text" : "password"}
                  autoComplete="new-password"
                  autoFocus
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setPasswordError("");
                  }}
                  aria-invalid={!!passwordError}
                  aria-describedby={passwordError ? "new-password-error password-rules" : "password-rules"}
                  className={`${authInputClass} pr-[64px]`}
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? "Ocultar senhas" : "Mostrar senhas"}
                  className="absolute top-1/2 right-[8px] h-[36px] -translate-y-1/2 rounded-[8px] px-[10px] text-[12px] font-bold text-ww-muted hover:text-ww-text"
                >
                  {show ? "Ocultar" : "Mostrar"}
                </button>
              </div>
              {passwordError && (
                <p id="new-password-error" role="alert" className="text-[13px] font-semibold text-red-400">
                  {passwordError}
                </p>
              )}
              <PasswordRules id="password-rules" password={password} />
            </div>

            <div className="flex flex-col gap-[8px]">
              <label htmlFor="confirm-password" className="text-[13px] font-semibold text-ww-label">
                Confirmar senha
              </label>
              <input
                id="confirm-password"
                type={show ? "text" : "password"}
                autoComplete="new-password"
                placeholder="••••••••"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                aria-invalid={mismatch}
                aria-describedby={mismatch ? "confirm-password-error" : undefined}
                className={authInputClass}
              />
              {mismatch && (
                <p id="confirm-password-error" role="alert" className="text-[13px] font-semibold text-red-400">
                  As senhas não coincidem.
                </p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={!passwordValid || loading}
            className={`${authPrimaryButtonClass} ${loading ? "opacity-60!" : ""}`}
          >
            {loading ? "Salvando…" : "Redefinir senha"}
          </button>
        </form>
      )}

      {step === 3 && (
        <div className="flex flex-col gap-[40px]">
          <AuthHeading title="Senha redefinida">
            Sua senha foi alterada. Por segurança, encerramos as sessões
            abertas em outros dispositivos.
          </AuthHeading>
          <Link href="/login" className={authPrimaryButtonClass}>
            Ir para o login
          </Link>
        </div>
      )}
    </AuthShell>
  );
}
