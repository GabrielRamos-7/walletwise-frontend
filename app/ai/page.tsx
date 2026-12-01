import { Sidebar } from "@/components/sidebar";
import { AiScreen } from "@/components/ai/ai-screen";
import { getConversations, getMessages } from "@/lib/api/ai";

/**
 * walletwise AI. `?c=` opens a conversation directly; an unknown or foreign
 * id falls back to a blank chat. Past the first render the screen keeps the
 * URL in step itself, without navigating.
 */
export default async function Ai({ searchParams }: PageProps<"/ai">) {
  const params = await searchParams;
  const requested = Array.isArray(params.c) ? params.c[0] : params.c;

  const [conversations, messages] = await Promise.all([
    getConversations(),
    requested ? getMessages(requested) : Promise.resolve(null),
  ]);

  return (
    // Fixed to the viewport so only the thread scrolls - except on phones,
    // where the sidebar stacks above the chat as on every other page.
    <div className="relative z-10 font-body grid h-screen grid-cols-[248px_280px_minmax(0,1fr)] overflow-hidden text-ww-text max-[1099px]:grid-cols-[248px_minmax(0,1fr)] max-[767px]:h-auto max-[767px]:grid-cols-1 max-[767px]:overflow-visible">
      <Sidebar active="/ai" />
      <AiScreen
        initialConversations={conversations}
        initialId={messages ? (requested ?? null) : null}
        initialMessages={messages}
      />
    </div>
  );
}
