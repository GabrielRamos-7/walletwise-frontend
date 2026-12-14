import { headers } from "next/headers";
import type { ChatMessage, Conversation } from "../ai";

async function fetchAi(path: string) {
  const cookie = (await headers()).get("cookie");

  return fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ai${path}`, {
    headers: cookie ? { cookie } : undefined,
    cache: "no-store",
  });
}

/** The user's conversations, most recently active first. */
export async function getConversations(): Promise<Conversation[]> {
  const response = await fetchAi("/conversations");

  if (!response.ok) {
    throw new Error(`Failed to load conversations (${response.status})`);
  }

  return ((await response.json()) as { conversations: Conversation[] })
    .conversations;
}

/**
 * One conversation's thread, or null when it doesn't exist (or isn't the
 * user's) - a stale `?c=` link falls back to a blank chat, not an error page.
 */
export async function getMessages(id: string): Promise<ChatMessage[] | null> {
  const response = await fetchAi(`/conversations/${encodeURIComponent(id)}/messages`);

  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Failed to load messages (${response.status})`);
  }

  return ((await response.json()) as { messages: ChatMessage[] }).messages;
}
