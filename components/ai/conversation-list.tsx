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
      className="h-9 w-full rounded-[10px] border border-ww-border-hover bg-ww-subtle px-2.5 text-[14px] font-semibold text-ww-text outline-none"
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
      className="absolute top-[38px] right-1 z-30 flex w-[172px] animate-ww-rise flex-col rounded-[12px] border border-ww-border bg-ww-card p-1.5"
      style={{ boxShadow: "0 18px 40px var(--ww-shadow)" }}
    >
      <button
        type="button"
        role="menuitem"
        onClick={onRename}
        className="flex cursor-pointer items-center gap-2.5 rounded-[9px] px-2.5 py-[9px] text-left text-[13px] font-bold text-ww-text hover:bg-ww-subtle"
      >
        <PencilIcon className="size-3.5 text-ww-muted" aria-hidden />
        Renomear
      </button>
      <button
        type="button"
        role="menuitem"
        disabled={disabled}
        onClick={onDelete}
        className="flex cursor-pointer items-center gap-2.5 rounded-[9px] px-2.5 py-[9px] text-left text-[13px] font-bold text-ww-danger hover:bg-ww-subtle disabled:cursor-not-allowed disabled:opacity-50"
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
        <div className="text-[15px] font-extrabold tracking-[-0.01em]">
          Conversas
        </div>
        <button
          type="button"
          aria-label={searchOpen ? "Fechar busca" : "Buscar conversas"}
          aria-pressed={searchOpen}
          onClick={() => onToggleSearch(!searchOpen)}
          className="grid size-8 cursor-pointer place-items-center rounded-[9px] text-ww-muted hover:bg-ww-card hover:text-ww-text"
        >
          <SearchIcon className="size-[17px]" aria-hidden />
        </button>
      </div>

      <button
        type="button"
        onClick={onNew}
        className={`flex h-[42px] shrink-0 cursor-pointer items-center gap-2.5 rounded-[12px] border border-ww-border px-3 text-left text-[14px] font-bold text-ww-text hover:border-ww-border-hover ${
          activeId === null ? "bg-ww-card" : "bg-transparent"
        }`}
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
          className="h-[38px] w-full shrink-0 rounded-[10px] border border-ww-border bg-ww-subtle px-3 text-[13px] text-ww-text outline-none placeholder:text-ww-muted"
        />
      )}

      <nav
        aria-label="Conversas"
        className="-mx-1 flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-1"
      >
        {needle && groups.length === 0 && (
          <div className="px-2.5 text-[13px] text-ww-muted">
            Nenhuma conversa encontrada.
          </div>
        )}

        {groups.map((group) => (
          <div key={group.label} className="flex flex-col gap-0.5">
            <div className="px-2.5 pb-1.5 text-[12px] font-bold text-ww-muted-2">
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
                  className="group relative"
                >
                  <button
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => onSelect(conversation.id)}
                    className={`block w-full cursor-pointer truncate rounded-[10px] py-[9px] pr-9 pl-2.5 text-left text-[14px] hover:bg-ww-card hover:text-ww-text ${
                      active
                        ? "bg-ww-card font-bold text-ww-text"
                        : "bg-transparent font-medium text-ww-text-2"
                    }`}
                  >
                    {titleOf(conversation)}
                  </button>

                  <button
                    type="button"
                    aria-label={`Opções de ${titleOf(conversation)}`}
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                    onClick={() => setMenuId(menuOpen ? null : conversation.id)}
                    className={`absolute top-1/2 right-1.5 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-[8px] text-ww-muted hover:bg-ww-subtle hover:text-ww-text focus-visible:opacity-100 group-hover:opacity-100 ${
                      active || menuOpen ? "opacity-100" : "opacity-0"
                    }`}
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
