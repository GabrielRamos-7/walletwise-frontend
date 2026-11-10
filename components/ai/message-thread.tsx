"use client";

import type { ChatMessage } from "@/lib/ai";
import { Markdown } from "@/components/ai/markdown";

/** Shown until the first token: three bouncing dots, then the tool status. */
function Typing({ status }: { status: string | null }) {
  return (
    <div
      role="status"
      aria-label={status ?? "Digitando"}
      className="flex h-6 items-center gap-2.5"
    >
      <span className="flex items-center gap-[5px]" aria-hidden>
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            className="ww-dot size-[7px] rounded-full bg-ww-muted"
            style={{ animationDelay: `${dot * 0.15}s` }}
          />
        ))}
      </span>
      {status && <span className="text-[13px] text-ww-muted">{status}</span>}
    </div>
  );
}

/**
 * One conversation. User messages are bubbles on the right; the assistant's
 * replies are unboxed Markdown at full width.
 *
 * `streamingId` is the reply currently arriving, so an unfinished PENDING
 * message from an earlier visit reads as interrupted rather than as typing.
 */
export function MessageThread({
  messages,
  streamingId,
  toolStatus,
}: {
  messages: ChatMessage[];
  streamingId: string | null;
  toolStatus: string | null;
}) {
  return (
    <div className="mx-auto flex max-w-[760px] flex-col gap-7 px-8 pt-12 pb-6 max-[767px]:px-4 max-[767px]:pt-8">
      {messages.map((message) => {
        if (message.role === "USER") {
          return (
            <div key={message.id} className="ww-fade flex justify-end">
              <div className="max-w-[78%] rounded-[18px_18px_6px_18px] border border-ww-border bg-ww-subtle px-4 py-[11px] text-[15px] leading-[1.55] text-pretty whitespace-pre-wrap text-ww-text">
                {message.content}
              </div>
            </div>
          );
        }

        const streaming = message.id === streamingId;
        const interrupted = !streaming && message.status !== "COMPLETED";

        if (streaming && !message.content) {
          return <Typing key={message.id} status={toolStatus} />;
        }

        return (
          <div key={message.id} className="flex flex-col gap-2">
            {message.content && <Markdown>{message.content}</Markdown>}
            {streaming && toolStatus && <Typing status={toolStatus} />}
            {interrupted && (
              <div className="text-[13px] text-ww-muted">
                Resposta interrompida.
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
