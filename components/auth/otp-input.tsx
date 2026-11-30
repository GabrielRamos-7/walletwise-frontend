"use client";

import { useImperativeHandle, useRef, type Ref } from "react";

export const OTP_LENGTH = 6;
export const emptyCode = () => Array<string>(OTP_LENGTH).fill("");

export type OtpInputHandle = { focus: (index?: number) => void };

/**
 * Six single-digit boxes. Typing advances, Backspace on an empty box clears
 * the previous one, ←/→ move, and a paste or OS one-time-code autofill fills
 * from the first box. `onComplete` fires once the sixth digit is entered.
 */
export function OtpInput({
  ref,
  id = "otp",
  value,
  onChange,
  onComplete,
  invalid = false,
  disabled = false,
  autoFocus = false,
  describedBy,
}: {
  ref?: Ref<OtpInputHandle>;
  id?: string;
  value: string[];
  onChange: (code: string[]) => void;
  onComplete: (code: string) => void;
  invalid?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  describedBy?: string | undefined;
}) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  // Synchronous, so a fast typist's next keystroke already lands in the next box.
  function focusDigit(index: number) {
    const el = inputs.current[index];
    el?.focus();
    el?.select();
  }

  useImperativeHandle(ref, () => ({ focus: (index = 0) => focusDigit(index) }));

  function setDigits(start: number, raw: string) {
    const chars = raw.replace(/\D/g, "").split("");
    const code = [...value];

    if (!chars.length) {
      code[start] = "";
      onChange(code);
      return;
    }

    let i = start;
    for (const char of chars) {
      if (i >= OTP_LENGTH) break;
      code[i++] = char;
    }
    onChange(code);

    if (i >= OTP_LENGTH && code.every(Boolean)) onComplete(code.join(""));
    else focusDigit(Math.min(i, OTP_LENGTH - 1));
  }

  return (
    <div
      role="group"
      aria-label="Código de 6 dígitos"
      aria-describedby={describedBy}
      className="grid grid-cols-6 gap-[10px]"
    >
      {value.map((digit, i) => (
        <input
          key={i}
          id={`${id}-${i}`}
          ref={(el) => {
            inputs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={OTP_LENGTH}
          aria-label={`Dígito ${i + 1}`}
          aria-invalid={invalid}
          disabled={disabled}
          autoFocus={autoFocus && i === 0}
          value={digit}
          onChange={(e) => {
            const next = e.target.value;
            // Typing into a filled box that wasn't selected appends to the old
            // digit; keep only what was just typed.
            setDigits(i, next.length > 1 && digit ? next.replace(digit, "") || next : next);
          }}
          onPaste={(e) => {
            e.preventDefault();
            setDigits(0, e.clipboardData.getData("text"));
          }}
          onFocus={(e) => e.target.select()}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !digit && i > 0) {
              e.preventDefault();
              const code = [...value];
              code[i - 1] = "";
              onChange(code);
              focusDigit(i - 1);
            } else if (e.key === "ArrowLeft" && i > 0) {
              e.preventDefault();
              focusDigit(i - 1);
            } else if (e.key === "ArrowRight" && i < OTP_LENGTH - 1) {
              e.preventDefault();
              focusDigit(i + 1);
            }
          }}
          className={`h-[60px] w-full min-w-0 rounded-[12px] border bg-ww-surface p-0 text-center text-[22px] font-extrabold tabular-nums text-ww-text focus:border-ww-accent focus:outline-none disabled:opacity-60 ${
            invalid ? "border-red-400" : digit ? "border-ww-border-hover" : "border-ww-border"
          }`}
        />
      ))}
    </div>
  );
}
