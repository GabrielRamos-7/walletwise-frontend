"use client";

import { useEffect, useRef, useState } from "react";
import {
  EllipsisIcon,
  PencilIcon,
  SearchIcon,
  SquarePenIcon,
  Trash2Icon,
} from "lucide-react";
import { groupConversations, type Conversation } from "@/lib/ai";
import { useEscape } from "@/components/ui/use-escape";

/** A conversation the API has no title for yet still needs a label. */
export function titleOf(conversation: Conversation) {
  return conversation.title || "Nova conversa";
}

/** Rename in place: Enter or leaving the field saves, Escape cancels. */
function RenameField({
  initial,
  onDone,
}: {
  initial: string;
  onDone: (title: string | null) => void;
}) {
  const [value, setValue] = useState(initial);
  // Enter saves and then blurs the field; without this the blur would save
  // a second time.
  const settled = useRef(false);

  function finish(title: string | null) {
    if (settled.current) return;
    settled.current = true;
    const trimmed = title?.trim();
    onDone(trimmed && trimmed !== initial ? trimmed : null);
  }

  return (
    <input
      autoFocus
      aria-label="Nome da conversa"
      value={value}
      maxLength={80}
      onFocus={(event) => event.currentTarget.select()}
      onChange={(event) => setValue(event.target.value)}
      onBlur={() => finish(value)}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          finish(value);
        }
        if (event.key === "Escape") {
          // Kept from the window listener that would also close the menu.
          event.stopPropagation();
          finish(null);
        }
      }}
      className="f-input !h-9 !px-2.5 !py-0 !text-[14px] !font-semibold"
    />
  );
}

function ItemMenu({
  disabled,
  onRename,
  onDelete,
}: {
  /** The conversation is streaming a reply; deleting it now would fail. */
  disabled: boolean;
  onRename: () => void;
  onDelete: () => void;
}) {
  return (
    <div
      role="menu"
      data-keep
      className="cmenu"
    >
      <button
        type="button"
        role="menuitem"
        onClick={onRename}
      >
        <PencilIcon className="size-3.5 text-gray-400" aria-hidden />
        Renomear
      </button>
      <button
        type="button"
        role="menuitem"
        disabled={disabled}
        onClick={onDelete}
        className="dg"
      >
        <Trash2Icon className="size-3.5" aria-hidden />
        Excluir
      </button>
    </div>
  );
}

/**
 * The "Conversas" column (design version A): new chat, search, and the
 * conversations grouped by last activity. Each one has a three-dot menu to
 * rename or delete it.
 */
export function ConversationList({
  conversations,
  activeId,
  busyId,
  searchOpen,
  query,
  onToggleSearch,
  onQuery,
  onSelect,
  onNew,
  onRename,
  onDelete,
}: {
  conversations: Conversation[];
  activeId: string | null;
  busyId: string | null;
  searchOpen: boolean;
  query: string;
  onToggleSearch: (open: boolean) => void;
  onQuery: (query: string) => void;
  onSelect: (id: string) => void;
  onNew: () => void;
  onRename: (id: string, title: string) => void;
  onDelete: (conversation: Conversation) => void;
}) {
  const [menuId, setMenuId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);

  useEscape(() => setMenuId(null));

  // Any click outside the open menu closes it.
  useEffect(() => {
    if (!menuId) return;
    function onPointerDown(event: PointerEvent) {
      if (!(event.target as Element).closest("[data-keep]")) setMenuId(null);
    }
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [menuId]);

  const needle = query.trim().toLowerCase();
  const groups = groupConversations(
    conversations.filter(
      (conversation) =>
        !needle || titleOf(conversation).toLowerCase().includes(needle),
    ),
    new Date(),
  );

  return (
    <>
      <div className="flex h-[26px] items-center justify-between px-2">
        <div className="font-geist text-[17px] font-semibold tracking-[-0.01em]">
          Conversas
        </div>
        <button
          type="button"
          aria-label={searchOpen ? "Fechar busca" : "Buscar conversas"}
          aria-pressed={searchOpen}
          onClick={() => onToggleSearch(!searchOpen)}
          className="icon-btn !size-8"
        >
          <SearchIcon className="size-[17px]" aria-hidden />
        </button>
      </div>

      <button
        type="button"
        onClick={onNew}
        className="btn-ghost flex h-[42px] shrink-0 items-center justify-center gap-2.5 !rounded-[12px] !py-0 !text-[14px]"
        style={
          activeId === null
            ? { borderColor: "color-mix(in oklab, var(--acc) 45%, transparent)" }
            : undefined
        }
      >
        <SquarePenIcon className="size-4" aria-hidden />
        Nova conversa
      </button>

      {searchOpen && (
        <input
          autoFocus
          type="search"
          aria-label="Buscar conversas"
          placeholder="Buscar conversas"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") onToggleSearch(false);
          }}
          className="f-input !h-[38px] !py-0 !text-[13px] shrink-0"
        />
      )}

      <nav
        aria-label="Conversas"
        className="-mx-1 flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-1"
      >
        {needle && groups.length === 0 && (
          <div className="px-2.5 text-[13px] text-gray-400">
            Nenhuma conversa encontrada.
          </div>
        )}

        {groups.map((group) => (
          <div key={group.label} className="flex flex-col gap-0.5">
            <div className="cg">
              {group.label}
            </div>

            {group.items.map((conversation) => {
              const active = conversation.id === activeId;
              const menuOpen = conversation.id === menuId;

              if (conversation.id === renamingId) {
                return (
                  <RenameField
                    key={conversation.id}
                    initial={titleOf(conversation)}
                    onDone={(title) => {
                      setRenamingId(null);
                      if (title) onRename(conversation.id, title);
                    }}
                  />
                );
              }

              return (
                <div
                  key={conversation.id}
                  data-keep={menuOpen || undefined}
                  className={`ci ${active ? "on" : ""}`}
                >
                  <button
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => onSelect(conversation.id)}
                    className="t h-full text-left"
                  >
                    {titleOf(conversation)}
                  </button>

                  <button
                    type="button"
                    aria-label={`Opções de ${titleOf(conversation)}`}
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                    onClick={() => setMenuId(menuOpen ? null : conversation.id)}
                    className="more"
                  >
                    <EllipsisIcon className="size-4" aria-hidden />
                  </button>

                  {menuOpen && (
                    <ItemMenu
                      disabled={conversation.id === busyId}
                      onRename={() => {
                        setMenuId(null);
                        setRenamingId(conversation.id);
                      }}
                      onDelete={() => {
                        setMenuId(null);
                        onDelete(conversation);
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </nav>
    </>
  );
}
