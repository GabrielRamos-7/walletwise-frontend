"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage, isCodeSpent, maskEmail } from "@/lib/auth-errors";
import {
  AuthHeading,
  AuthShell,
  authLinkClass,
  authPrimaryButtonClass,
} from "@/components/auth/auth-shell";
import { ResendCode } from "@/components/auth/resend-code";
import { emptyCode, OtpInput, type OtpInputHandle } from "@/components/auth/otp-input";

const WRONG_CODE = "Código incorreto. Confira o e-mail e tente novamente.";

export function VerifyEmailForm({ email }: { email: string }) {
  const router = useRouter();
  const [code, setCode] = useState(emptyCode);
  const [codeError, setCodeError] = useState("");
  const [loading, setLoading] = useState(false);
  const otpRef = useRef<OtpInputHandle>(null);

  if (!email) {
    return (
      <AuthShell>
        <AuthHeading title="Confirme seu e-mail">
          Não encontramos o e-mail a confirmar. Crie sua conta ou entre para
          receber um novo código.
        </AuthHeading>
        <div className="flex flex-col gap-[22px]">
          <Link href="/register" className={authPrimaryButtonClass}>
            Criar conta
          </Link>
          <Link href="/login" className={`self-center text-[14px] ${authLinkClass}`}>
            Voltar para o login
          </Link>
        </div>
      </AuthShell>
    );
  }

  async function verify(otp: string) {
    if (loading) return;
    setLoading(true);
    const { error } = await authClient.emailOtp.verifyEmail({ email, otp });

    if (error) {
      setLoading(false);
      setCodeError(authErrorMessage(error, WRONG_CODE));
      otpRef.current?.focus(isCodeSpent(error) ? 0 : 5);
      return;
    }
    // The API signs the user in on verification, so go straight to the app.
    router.push("/");
  }

  async function resend() {
    const { error } = await authClient.emailOtp.sendVerificationOtp({
      email,
      type: "email-verification",
    });
    if (error) {
      setCodeError(authErrorMessage(error, "Não foi possível enviar o código. Tente novamente."));
      return false;
    }
    setCode(emptyCode());
    setCodeError("");
    otpRef.current?.focus(0);
    return true;
  }

  const codeFull = code.every(Boolean);

  return (
    <AuthShell>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (codeFull) verify(code.join(""));
        }}
        noValidate
        className="flex flex-col gap-[40px]"
      >
        <AuthHeading title="Confirme seu e-mail">
          Enviamos um código de 6 dígitos para{" "}
          <span className="font-bold text-ww-text">{maskEmail(email)}</span>.
          Digite-o abaixo para ativar sua conta. Ele expira em 10 minutos.
        </AuthHeading>

        <div className="flex flex-col gap-[10px]">
          <label htmlFor="verify-code-0" className="text-[13px] font-semibold text-ww-label">
            Código
          </label>
          <OtpInput
            ref={otpRef}
            id="verify-code"
            autoFocus
            value={code}
            onChange={(next) => {
              setCode(next);
              setCodeError("");
            }}
            onComplete={verify}
            invalid={!!codeError}
            describedBy={codeError ? "verify-code-error" : undefined}
          />
          {codeError && (
            <p id="verify-code-error" role="alert" className="text-[13px] font-semibold text-red-400">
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
            {loading ? "Confirmando…" : "Confirmar e-mail"}
          </button>
          <ResendCode onResend={resend} />
        </div>
      </form>

      <Link href="/login" className={`self-center text-[14px] ${authLinkClass}`}>
        Voltar para o login
      </Link>
    </AuthShell>
  );
}
