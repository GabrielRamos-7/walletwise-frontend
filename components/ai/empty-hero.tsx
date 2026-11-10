"use client";

import { suggestions } from "@/lib/ai";

/**
 * Above the composer in a blank chat. Bottom-aligned inside the scroll area,
 * so it always sits just over the centred composer.
 */
export function EmptyHero() {
  return (
    <div className="ww-fade box-border flex min-h-full flex-col items-center justify-end gap-3.5 px-8 pt-10 pb-8 text-center">
      <div className="text-[15px] tracking-[-0.02em] text-ww-muted">
        <span className="font-bold">wallet</span>
        <span className="font-normal">wise</span>{" "}
        <span className="font-bold text-ww-accent-ink">AI</span>
      </div>
      <h1 className="m-0 text-[34px] font-extrabold tracking-[-0.03em] text-balance">
        Como posso ajudar com suas finanças?
      </h1>
    </div>
  );
}

/** Below the composer in a blank chat. A pill sends its prompt immediately. */
export function SuggestionPills({
  disabled,
  onPick,
}: {
  disabled: boolean;
  onPick: (prompt: string) => void;
}) {
  return (
    <div className="ww-fade flex flex-wrap justify-center gap-2 pt-[18px]">
      {suggestions(new Date()).map((suggestion) => (
        <button
          key={suggestion.title}
          type="button"
          disabled={disabled}
          onClick={() => onPick(suggestion.prompt)}
          className="h-[34px] cursor-pointer rounded-full border border-ww-border bg-ww-card px-3.5 text-[13px] font-semibold whitespace-nowrap text-ww-text-2 hover:border-ww-border-hover hover:text-ww-text disabled:cursor-not-allowed disabled:opacity-60"
        >
          {suggestion.title}
        </button>
      ))}
    </div>
  );
}
