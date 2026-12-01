"use client";

import { useLayoutEffect, type Ref, type RefObject } from "react";
import { ArrowUp } from "lucide-react";

const MIN_HEIGHT = 40;
const MAX_HEIGHT = 180;

/**
 * The message box: a textarea and nothing else, as designed. Enter sends,
 * Shift+Enter breaks the line, and Enter that confirms an IME composition is
 * left alone. It grows with its content up to MAX_HEIGHT, then scrolls.
 *
 * `frameRef` is the outer wrapper the screen animates when a blank chat's
 * composer glides to the bottom.
 */
export function Composer({
  value,
  onChange,
  onSend,
  pending,
  textareaRef,
  frameRef,
}: {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  /** A reply is streaming; typing is allowed, sending is not. */
  pending: boolean;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  frameRef: Ref<HTMLDivElement>;
}) {
  // Measured after every change, including the reset to "" after a send.
  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = `${MIN_HEIGHT}px`;
    textarea.style.height = `${Math.min(textarea.scrollHeight, MAX_HEIGHT)}px`;
  }, [value, textareaRef]);

  return (
    <div
      ref={frameRef}
      className="mx-auto w-full max-w-[760px] shrink-0 px-8 max-[767px]:px-4"
    >
      <div
        // Clicks on the padding still land in the textarea.
        onClick={(event) => {
          if (event.target === event.currentTarget) textareaRef.current?.focus();
        }}
        className="composer"
      >
        <textarea
          ref={textareaRef}
          rows={1}
          aria-label="Mensagem"
          placeholder="Pergunte algo..."
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              if (!pending) onSend();
            }
            if (event.key === "Escape") event.currentTarget.blur();
          }}
        />
        <button
          type="button"
          aria-label="Enviar"
          disabled={pending || value.trim().length === 0}
          onClick={onSend}
          className={`sendb ${!pending && value.trim() ? "on" : ""}`}
        >
          <ArrowUp size={18} aria-hidden />
        </button>
      </div>
    </div>
  );
}
