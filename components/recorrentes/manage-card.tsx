"use client";

import { PencilIcon, Trash2Icon } from "lucide-react";
import { formatSigned } from "@/lib/format";
import { frequencyLabel, type RecurrentTransaction } from "@/lib/recurrences";
import { PauseRecurrenceIcon, ResumeRecurrenceIcon } from "./recurrence-icons";

type Handlers = {
  onPause: (rule: RecurrentTransaction) => void;
  onResume: (rule: RecurrentTransaction) => void;
  onEdit: (rule: RecurrentTransaction) => void;
  onDelete: (rule: RecurrentTransaction) => void;
  /** The rule whose pause/resume request is in flight. */
  pendingId: string | null;
};

const ACTION =
  "flex h-7 cursor-pointer items-center justify-center rounded-lg px-[9px] disabled:cursor-not-allowed disabled:opacity-60";

function signedAmount(rule: RecurrentTransaction) {
  const value = Number(rule.amount);
  return formatSigned(rule.type === "RECURRENT_DEPOSIT" ? value : -value);
}

function Row({ rule, ...handlers }: { rule: RecurrentTransaction } & Handlers) {
  const paused = !rule.active;
  const pending = handlers.pendingId === rule.id;

  return (
    <li
      className={`grid items-center gap-3 border-t border-ww-row-border py-2.5 ${
        paused
          ? "grid-cols-[minmax(0,1fr)_auto_auto]"
          : "grid-cols-[minmax(0,1fr)_auto_auto_auto]"
      } max-[560px]:grid-cols-[minmax(0,1fr)_auto]`}
    >
      <div className={`flex min-w-0 flex-col gap-0.5 ${paused ? "opacity-55" : ""}`}>
        <span className="truncate text-[14px] font-bold">{rule.name}</span>
        <span className="text-[12px] text-ww-muted">{frequencyLabel(rule)}</span>
      </div>

      {!paused && (
        <span className="flex items-center gap-1.5 rounded-full bg-ww-badge-deposit-bg px-[9px] py-[3px] text-[11px] font-extrabold text-ww-badge-deposit max-[560px]:hidden">
          <span aria-hidden className="size-1.5 rounded-full bg-ww-badge-deposit" />
          Ativa
        </span>
      )}

      <span
        className={`min-w-[120px] text-right text-[14px] font-extrabold tabular-nums max-[560px]:min-w-0 ${
          paused ? "text-ww-muted" : "text-ww-text"
        }`}
      >
        {signedAmount(rule)}
      </span>

      <div className="flex justify-end gap-1 max-[560px]:col-span-2">
        {paused ? (
          <button
            type="button"
            title="Retomar"
            aria-label={`Retomar ${rule.name}`}
            disabled={pending}
            onClick={() => handlers.onResume(rule)}
            className={`${ACTION} bg-ww-accent text-ww-on-accent hover:bg-ww-accent-hover`}
          >
            <ResumeRecurrenceIcon className="size-4" />
          </button>
        ) : (
          <button
            type="button"
            title="Pausar"
            aria-label={`Pausar ${rule.name}`}
            disabled={pending}
            onClick={() => handlers.onPause(rule)}
            className={`${ACTION} bg-ww-subtle text-ww-text-2 hover:text-ww-text`}
          >
            <PauseRecurrenceIcon className="size-4" />
          </button>
        )}
        <button
          type="button"
          title="Editar"
          aria-label={`Editar ${rule.name}`}
          onClick={() => handlers.onEdit(rule)}
          className={`${ACTION} bg-ww-subtle text-ww-text-2 hover:text-ww-text`}
        >
          <PencilIcon className="size-3.5" />
        </button>
        <button
          type="button"
          title="Excluir"
          aria-label={`Excluir ${rule.name}`}
          onClick={() => handlers.onDelete(rule)}
          className={`${ACTION} bg-ww-subtle text-ww-danger`}
        >
          <Trash2Icon className="size-3.5" />
        </button>
      </div>
    </li>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="pb-2 text-[12px] font-bold tracking-[0.08em] text-ww-muted uppercase">
      {children}
    </div>
  );
}

/**
 * Every rule, active first. The API already orders them by next occurrence,
 * with paused rules (which have none) after, by name.
 */
export function ManageCard({
  rules,
  ...handlers
}: { rules: RecurrentTransaction[] } & Handlers) {
  const active = rules.filter((rule) => rule.active);
  const paused = rules.filter((rule) => !rule.active);

  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-ww-border bg-ww-card px-6 py-5 max-[767px]:px-5">
      <h2 className="text-[17px] font-extrabold tracking-[-0.01em]">
        Gerenciar
      </h2>

      <div>
        <SectionLabel>Ativas · {active.length}</SectionLabel>
        {active.length === 0 ? (
          <p className="border-t border-ww-row-border py-3 text-[13px] text-ww-muted">
            Todas as recorrências estão pausadas.
          </p>
        ) : (
          <ul>
            {active.map((rule) => (
              <Row key={rule.id} rule={rule} {...handlers} />
            ))}
          </ul>
        )}
      </div>

      {paused.length > 0 && (
        <div className="pt-[18px]">
          <SectionLabel>Pausadas · {paused.length}</SectionLabel>
          <ul>
            {paused.map((rule) => (
              <Row key={rule.id} rule={rule} {...handlers} />
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
