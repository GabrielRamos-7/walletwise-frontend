"use client";

import { suggestions } from "@/lib/ai";

/**
 * Above the composer in a blank chat. Bottom-aligned inside the scroll area,
 * so it always sits just over the centred composer.
 */
export function EmptyHero() {
  return (
    <div className="ww-fade box-border flex min-h-full flex-col items-center justify-end gap-3.5 px-8 pt-10 pb-8 text-center">
      <div className="font-geist text-[15px] tracking-[-0.02em] text-gray-400">
        <b className="font-semibold">wallet</b>
        <span className="font-light">wise</span>{" "}
        <span className="cb-gradient-text font-semibold">AI</span>
      </div>
      <h1 className="font-geist m-0 text-[40px] leading-[1.1] font-light tracking-[-0.03em] text-balance max-[767px]:text-[30px]">
        Como posso ajudar com suas{" "}
        <span className="cb-gradient-text">finanças</span>?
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
          className="pill"
        >
          {suggestion.title}
        </button>
      ))}
    </div>
  );
}
