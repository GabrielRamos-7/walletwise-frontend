"use client";

import { useEffect, useState } from "react";

const RESEND_SECONDS = 30;
const NOTE_SECONDS = 5;

/**
 * "Não recebeu? Reenviar em 0:30" countdown that turns into a "Reenviar
 * código" link. The countdown starts when this mounts, so it only ticks while
 * the code step is on screen.
 */
export function ResendCode({ onResend }: { onResend: () => Promise<boolean> }) {
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [resent, setResent] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  async function resend() {
    setSending(true);
    const ok = await onResend();
    setSending(false);
    if (!ok) return;
    setResent(true);
    setSecondsLeft(RESEND_SECONDS);
  }

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = String(secondsLeft % 60).padStart(2, "0");
  const showNote = resent && secondsLeft > RESEND_SECONDS - NOTE_SECONDS;

  return (
    <div className="flex flex-col items-center gap-3">
      <p className="text-[14px] text-ww-muted">
        Não recebeu?{" "}
        {secondsLeft > 0 ? (
          <span className="font-bold tabular-nums text-ww-label">
            Reenviar em {minutes}:{seconds}
          </span>
        ) : (
          <button
            type="button"
            onClick={resend}
            disabled={sending}
            className="font-bold text-ww-accent hover:text-ww-accent-hover disabled:opacity-60"
          >
            Reenviar código
          </button>
        )}
      </p>
      <p role="status" className="text-[13px] text-ww-muted">
        {showNote ? "Novo código enviado." : ""}
      </p>
    </div>
  );
}
