/**
 * walletwise AI: shapes and helpers shared by the page and its client
 * components. Fetching lives in `lib/api/ai.ts`; nothing here touches
 * `next/headers`, so client code can import it.
 */

export type Conversation = {
  id: string;
  title: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ChatMessage = {
  id: string;
  role: "USER" | "ASSISTANT";
  content: string;
  /** PENDING/FAILED mark a reply that never finished streaming. */
  status: "PENDING" | "COMPLETED" | "FAILED";
  createdAt: string;
};

export const AI_API = `${process.env.NEXT_PUBLIC_API_URL}/api/ai`;

/**
 * The list title for a first message - the same rule the API applies, so the
 * optimistic entry doesn't change once the list is reloaded.
 */
export function conversationTitle(message: string) {
  let title = message.replace(/\s+/g, " ").trim().replace(/[?!.]+$/, "");
  if (title.length > 40) {
    title = title.slice(0, 40);
    const lastSpace = title.lastIndexOf(" ");
    if (lastSpace > 20) title = title.slice(0, lastSpace);
    title += "…";
  }
  return title.charAt(0).toUpperCase() + title.slice(1);
}

const GROUP_LABELS = [
  "Hoje",
  "Ontem",
  "Últimos 7 dias",
  "Últimos 30 dias",
  // Not in the design, which only seeds a month of history; without it an
  // older conversation would silently drop out of the list.
  "Mais antigas",
] as const;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole local days between two instants, by calendar date. */
function daysAgo(iso: string, now: Date) {
  const then = new Date(iso);
  const startOf = (date: Date) =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  return Math.round((startOf(now) - startOf(then)) / DAY_MS);
}

function groupOf(days: number) {
  if (days <= 0) return "Hoje";
  if (days === 1) return "Ontem";
  if (days <= 7) return "Últimos 7 dias";
  if (days <= 30) return "Últimos 30 dias";
  return "Mais antigas";
}

/** Groups by last activity, newest first, dropping empty groups. */
export function groupConversations(conversations: Conversation[], now: Date) {
  const sorted = [...conversations].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  );

  return GROUP_LABELS.map((label) => ({
    label,
    items: sorted.filter(
      (conversation) => groupOf(daysAgo(conversation.updatedAt, now)) === label,
    ),
  })).filter((group) => group.items.length > 0);
}

export type SseEvent = { event: string; data: unknown };

/**
 * Reads a `text/event-stream` body. `EventSource` only does GET, and sending a
 * message is a POST, so the frames are parsed by hand: they end at a blank
 * line and may arrive split across - or several to a - network chunk.
 */
export async function readSse(
  response: Response,
  onEvent: (event: SseEvent) => void,
) {
  if (!response.body) return;

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += value.replace(/\r\n/g, "\n");

    let boundary = buffer.indexOf("\n\n");
    while (boundary !== -1) {
      const frame = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);
      boundary = buffer.indexOf("\n\n");

      let event = "message";
      const data: string[] = [];
      for (const line of frame.split("\n")) {
        if (line.startsWith("event:")) event = line.slice(6).trim();
        else if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
      }
      if (data.length === 0) continue;

      try {
        onEvent({ event, data: JSON.parse(data.join("\n")) });
      } catch {
        // A frame that isn't JSON is not one this API sends; skip it.
      }
    }
  }
}

/** What the assistant is doing while a tool runs, by tool name. */
const TOOL_LABELS: Record<string, string> = {
  "get-transactions": "Consultando suas transações…",
  "create-transaction": "Registrando a transação…",
  "update-transaction": "Atualizando a transação…",
  "delete-transaction": "Excluindo a transação…",
  "get-recurrent-transactions": "Consultando suas recorrentes…",
  "create-recurrent-transaction": "Criando a transação recorrente…",
  "update-recurrent-transaction": "Atualizando a transação recorrente…",
  "set-recurrent-transaction-active": "Atualizando a transação recorrente…",
  "delete-recurrent-transaction": "Excluindo a transação recorrente…",
  "get-accounts": "Consultando suas contas…",
  "create-account": "Criando a conta…",
  "update-account": "Atualizando a conta…",
  "delete-account": "Excluindo a conta…",
  "get-goals": "Consultando suas metas…",
  "get-goal-details": "Consultando a meta…",
  "create-goal": "Criando a meta…",
  "update-goal": "Atualizando a meta…",
  "delete-goal": "Excluindo a meta…",
  "contribute-to-goal": "Registrando o aporte…",
  "get-calendar-events": "Consultando seu calendário…",
  "create-calendar-event": "Criando o evento…",
  "update-calendar-event": "Atualizando o evento…",
  "delete-calendar-event": "Excluindo o evento…",
};

export function toolLabel(name: string) {
  return TOOL_LABELS[name] ?? "Consultando seus dados…";
}

/** The blank chat's suggestion pills; the first one names the current month. */
export function suggestions(now: Date) {
  const month = now.toLocaleDateString("pt-BR", { month: "long" });

  return [
    { title: "Resumo do mês", prompt: `Me dá um resumo do mês de ${month}` },
    { title: "Onde posso economizar?", prompt: "Onde posso economizar este mês?" },
    { title: "Progresso das metas", prompt: "Como estão minhas metas?" },
    { title: "Próximos pagamentos", prompt: "Quais são meus próximos pagamentos?" },
  ];
}
