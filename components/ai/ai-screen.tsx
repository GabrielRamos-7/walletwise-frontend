"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { PanelLeftIcon } from "lucide-react";
import {
  AI_API,
  conversationTitle,
  readSse,
  toolLabel,
  type ChatMessage,
  type Conversation,
} from "@/lib/ai";
import { Composer } from "@/components/ai/composer";
import { ConversationList, titleOf } from "@/components/ai/conversation-list";
import { EmptyHero, SuggestionPills } from "@/components/ai/empty-hero";
import { MessageThread } from "@/components/ai/message-thread";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";

/** The thread of a blank chat, until the API hands back its conversation id. */
const NEW = "__new__";

/** Within this many pixels of the bottom, a streaming reply keeps it in view. */
const STICK_DISTANCE = 80;

type Pending = {
  /** Thread key the reply streams into: NEW until `start`, then the id. */
  key: string;
  messageId: string;
  /** The running tool's status line, cleared when text arrives. */
  tool: string | null;
};

function urlFor(id: string | null) {
  return id ? `/ai?c=${encodeURIComponent(id)}` : "/ai";
}

/**
 * walletwise AI. Everything after the first render happens client-side: the
 * active conversation is mirrored to `?c=` with the History API rather than a
 * navigation, so a reply that is still streaming is never remounted away.
 */
export function AiScreen({
  initialConversations,
  initialId,
  initialMessages,
}: {
  initialConversations: Conversation[];
  initialId: string | null;
  initialMessages: ChatMessage[] | null;
}) {
  const [conversations, setConversations] = useState(initialConversations);
  const [activeId, setActiveId] = useState(initialId);
  const [threads, setThreads] = useState<Record<string, ChatMessage[]>>(() =>
    initialId && initialMessages ? { [initialId]: initialMessages } : {},
  );
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState<Pending | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [deleting, setDeleting] = useState<Conversation | null>(null);
  const [deletePending, setDeletePending] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  /** Whether the thread should follow new content (the user is at the bottom). */
  const stickRef = useRef(true);
  /** The composer's top before the first send, for the glide to the bottom. */
  const flipFrom = useRef<number | null>(null);
  // Read inside the stream's callbacks, which outlive the render they began in.
  const activeRef = useRef(activeId);
  const threadsRef = useRef(threads);
  useEffect(() => {
    activeRef.current = activeId;
    threadsRef.current = threads;
  });

  const key = activeId ?? NEW;
  const messages = threads[key] ?? [];
  const isEmpty = activeId === null && messages.length === 0;
  const lastLength = messages.at(-1)?.content.length ?? 0;

  // The glide: the composer is laid out at the bottom, then played back from
  // where it sat in the middle (FLIP), so it slides down rather than jumping.
  useLayoutEffect(() => {
    const frame = frameRef.current;
    const from = flipFrom.current;
    flipFrom.current = null;
    if (isEmpty || !frame || from === null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const delta = from - frame.getBoundingClientRect().top;
    if (Math.abs(delta) < 1) return;

    frame.animate(
      [{ transform: `translateY(${delta}px)` }, { transform: "none" }],
      { duration: 520, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
    );
  }, [isEmpty]);

  // A different conversation always opens at its newest message.
  useLayoutEffect(() => {
    stickRef.current = true;
    const scroller = scrollRef.current;
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  }, [key, loadingId]);

  // New messages and streamed text follow only if the user hasn't scrolled up.
  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    if (scroller && stickRef.current) scroller.scrollTop = scroller.scrollHeight;
  }, [messages.length, lastLength, pending?.tool]);

  function focusComposer() {
    setTimeout(() => textareaRef.current?.focus(), 0);
  }

  async function select(id: string | null, push = true) {
    setDrawerOpen(false);
    setActiveId(id);
    if (push) window.history.pushState(null, "", urlFor(id));

    if (id === null) {
      setDraft("");
      focusComposer();
      return;
    }
    if (threadsRef.current[id]) return;

    setLoadingId(id);
    try {
      const response = await fetch(`${AI_API}/${encodeURIComponent(id)}/messages`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error(String(response.status));

      const { messages: loaded } = (await response.json()) as {
        messages: ChatMessage[];
      };
      setThreads((current) => ({ ...current, [id]: loaded }));
    } catch {
      toast.add({
        type: "error",
        title: "Não foi possível abrir a conversa",
        description: "Tente novamente em instantes.",
      });
      if (activeRef.current === id) {
        setActiveId(null);
        window.history.replaceState(null, "", urlFor(null));
      }
    } finally {
      setLoadingId((current) => (current === id ? null : current));
    }
  }

  // Back and forward move between conversations the same way the list does.
  const selectRef = useRef(select);
  useEffect(() => {
    selectRef.current = select;
  });
  useEffect(() => {
    function onPopState() {
      const id = new URLSearchParams(window.location.search).get("c");
      selectRef.current(id, false);
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  async function send(raw?: string) {
    const text = (raw ?? draft).trim();
    if (!text || pending) return;

    const conversationId = activeId;
    let threadKey = conversationId ?? NEW;
    const stamp = new Date().toISOString();
    const local = `local-${Date.now()}`;
    const reply: ChatMessage = {
      id: `${local}-ai`,
      role: "ASSISTANT",
      content: "",
      status: "PENDING",
      createdAt: stamp,
    };

    if (isEmpty && frameRef.current) {
      flipFrom.current = frameRef.current.getBoundingClientRect().top;
    }
    stickRef.current = true;

    const startKey = threadKey;
    setThreads((current) => ({
      ...current,
      [startKey]: [
        ...(current[startKey] ?? []),
        { id: `${local}-user`, role: "USER", content: text, status: "COMPLETED", createdAt: stamp },
        reply,
      ],
    }));
    setDraft("");
    setSearchOpen(false);
    setQuery("");
    setPending({ key: threadKey, messageId: reply.id, tool: null });

    // Each update targets the key current when it is issued: a new chat's
    // thread moves from NEW to its real id on `start`.
    function patchReply(update: (message: ChatMessage) => ChatMessage) {
      const target = threadKey;
      setThreads((current) => ({
        ...current,
        [target]: (current[target] ?? []).map((message) =>
          message.id === reply.id ? update(message) : message,
        ),
      }));
    }

    let failed = false;
    try {
      const response = await fetch(`${AI_API}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          message: text,
          ...(conversationId && { conversationId }),
        }),
      });
      if (!response.ok) throw new Error(String(response.status));

      await readSse(response, ({ event, data }) => {
        if (event === "start" && threadKey === NEW) {
          const id = (data as { conversationId: string }).conversationId;
          setThreads(({ [NEW]: moved = [], ...rest }) => ({ ...rest, [id]: moved }));
          threadKey = id;
          setPending((current) => current && { ...current, key: id });
          setConversations((list) => [
            { id, title: conversationTitle(text), createdAt: stamp, updatedAt: stamp },
            ...list,
          ]);
          // Only if the user is still on the blank chat they sent from.
          if (activeRef.current === null) {
            setActiveId(id);
            window.history.replaceState(null, "", urlFor(id));
          }
        } else if (event === "token") {
          const chunk = (data as { text: string }).text;
          setPending((current) => current && { ...current, tool: null });
          patchReply((message) => ({ ...message, content: message.content + chunk }));
        } else if (event === "tool-call") {
          const name = (data as { name: string }).name;
          setPending((current) => current && { ...current, tool: toolLabel(name) });
        } else if (event === "done") {
          patchReply((message) => ({ ...message, status: "COMPLETED" }));
          const id = threadKey;
          const now = new Date().toISOString();
          setConversations((list) =>
            list.map((item) => (item.id === id ? { ...item, updatedAt: now } : item)),
          );
        } else if (event === "chat-error") {
          failed = true;
        }
      });
    } catch {
      failed = true;
    }

    if (failed) {
      patchReply((message) => ({ ...message, status: "FAILED" }));
      toast.add({
        type: "error",
        title: "Não foi possível concluir a resposta",
        description: "Tente enviar a mensagem novamente.",
      });
    }
    setPending(null);
  }

  async function rename(id: string, title: string) {
    const previous = conversations;
    setConversations((list) =>
      list.map((item) => (item.id === id ? { ...item, title } : item)),
    );

    try {
      const response = await fetch(`${AI_API}/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ title }),
      });
      if (!response.ok) throw new Error(String(response.status));
    } catch {
      setConversations(previous);
      toast.add({
        type: "error",
        title: "Não foi possível renomear a conversa",
        description: "Tente novamente em instantes.",
      });
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    const { id } = deleting;
    setDeletePending(true);

    try {
      const response = await fetch(`${AI_API}/${encodeURIComponent(id)}`, {
        method: "DELETE",
        credentials: "include",
      });
      // Already gone is as good as deleted.
      if (!response.ok && response.status !== 404) {
        throw new Error(String(response.status));
      }

      setConversations((list) => list.filter((item) => item.id !== id));
      setThreads((current) => {
        const rest = { ...current };
        delete rest[id];
        return rest;
      });
      if (activeId === id) {
        setActiveId(null);
        window.history.replaceState(null, "", urlFor(null));
      }
      toast.add({ type: "success", title: "Conversa excluída" });
      setDeleting(null);
    } catch {
      toast.add({
        type: "error",
        title: "Não foi possível excluir a conversa",
        description: "Tente novamente em instantes.",
      });
    } finally {
      setDeletePending(false);
    }
  }

  return (
    <>
      {drawerOpen && (
        <div
          aria-hidden
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-30 min-[1100px]:hidden"
          style={{ background: "var(--ww-shadow)" }}
        />
      )}

      {/* A column of its own on wide screens; a drawer below 1100px. */}
      <aside
        className={`flex min-h-0 flex-col gap-[18px] border-r border-ww-border-soft bg-ww-bg px-3 pt-8 pb-5 max-[1099px]:fixed max-[1099px]:inset-y-0 max-[1099px]:left-0 max-[1099px]:z-40 max-[1099px]:w-[280px] ${
          drawerOpen ? "ww-slide" : "max-[1099px]:hidden"
        }`}
      >
        <ConversationList
          conversations={conversations}
          activeId={activeId}
          busyId={pending?.key ?? null}
          searchOpen={searchOpen}
          query={query}
          onToggleSearch={(open) => {
            setSearchOpen(open);
            setQuery("");
          }}
          onQuery={setQuery}
          onSelect={(id) => select(id)}
          onNew={() => select(null)}
          onRename={rename}
          onDelete={setDeleting}
        />
      </aside>

      <main className="relative flex min-h-0 min-w-0 flex-col max-[767px]:h-dvh">
        <button
          type="button"
          aria-label="Abrir conversas"
          onClick={() => setDrawerOpen(true)}
          className="absolute top-4 left-4 z-10 grid size-9 cursor-pointer place-items-center rounded-[10px] border border-ww-border bg-ww-card text-ww-muted hover:text-ww-text min-[1100px]:hidden"
        >
          <PanelLeftIcon className="size-[18px]" aria-hidden />
        </button>

        <div
          ref={scrollRef}
          onScroll={(event) => {
            const el = event.currentTarget;
            stickRef.current =
              el.scrollHeight - el.scrollTop - el.clientHeight < STICK_DISTANCE;
          }}
          className="min-h-0 flex-[1_1_0] overflow-y-auto"
        >
          {isEmpty ? (
            <EmptyHero />
          ) : loadingId === activeId && messages.length === 0 ? (
            <div className="flex h-full items-center justify-center text-ww-muted">
              <Spinner />
            </div>
          ) : (
            <MessageThread
              messages={messages}
              streamingId={pending?.key === key ? pending.messageId : null}
              toolStatus={pending?.key === key ? pending.tool : null}
            />
          )}
        </div>

        <Composer
          value={draft}
          onChange={setDraft}
          onSend={() => send()}
          pending={pending !== null}
          textareaRef={textareaRef}
          frameRef={frameRef}
        />

        {/* Splits the leftover height with the scroll area while the chat is
            blank, which centres the composer; shrinks to the disclaimer once
            there is a conversation. */}
        <div
          className={`mx-auto box-border min-h-0 w-full max-w-[760px] px-8 max-[767px]:px-4 ${
            isEmpty ? "flex-[1_1_0]" : "flex-none"
          }`}
        >
          {isEmpty ? (
            <SuggestionPills disabled={pending !== null} onPick={(prompt) => send(prompt)} />
          ) : (
            <div className="ww-fade pt-2.5 pb-4 text-center text-[12px] text-ww-muted-2">
              O walletwise AI pode cometer erros. Confira valores importantes.
            </div>
          )}
        </div>
      </main>

      {deleting && (
        <ConfirmDialog
          title="Excluir conversa?"
          confirmLabel="Excluir"
          pendingLabel="Excluindo…"
          tone="danger"
          pending={deletePending}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        >
          “{titleOf(deleting)}” e todas as suas mensagens serão excluídas. Essa
          ação não pode ser desfeita.
        </ConfirmDialog>
      )}
    </>
  );
}
