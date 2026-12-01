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
  "flex h-7 cursor-pointer items-center justify-center rounded-lg px-[9px] transition-all duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60";

function signedAmount(rule: RecurrentTransaction) {
  const value = Number(rule.amount);
  return formatSigned(rule.type === "RECURRENT_DEPOSIT" ? value : -value);
}

function Row({ rule, ...handlers }: { rule: RecurrentTransaction } & Handlers) {
  const paused = !rule.active;
  const pending = handlers.pendingId === rule.id;

  return (
    <li
      className={`grid items-center gap-3 border-t border-white/[0.06] py-2.5 transition-colors hover:bg-white/[0.03] ${
        paused
          ? "grid-cols-[minmax(0,1fr)_auto_auto]"
          : "grid-cols-[minmax(0,1fr)_auto_auto_auto]"
      } max-[560px]:grid-cols-[minmax(0,1fr)_auto]`}
    >
      <div className={`flex min-w-0 flex-col gap-0.5 ${paused ? "opacity-55" : ""}`}>
        <span className="truncate text-[14px] font-bold">{rule.name}</span>
        <span className="text-[12px] text-gray-500">{frequencyLabel(rule)}</span>
      </div>

      {!paused && (
        <span className="flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-[9px] py-[3px] text-[11px] font-extrabold text-emerald-300 max-[560px]:hidden">
          <span aria-hidden className="size-1.5 rounded-full bg-emerald-400" />
          Ativa
        </span>
      )}

      <span
        className={`font-geist tnum min-w-[120px] text-right text-[14px] font-semibold max-[560px]:min-w-0 ${
          paused
            ? "text-gray-500"
            : rule.type === "RECURRENT_DEPOSIT"
              ? "text-emerald-300"
              : ""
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
            className={`${ACTION} bg-gradient-to-r from-cyan-400 to-emerald-400 text-[#00110d] shadow-[0_0_16px_-4px_var(--acc)]`}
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
            className={`${ACTION} bg-white/[0.06] text-gray-300 hover:text-white`}
          >
            <PauseRecurrenceIcon className="size-4" />
          </button>
        )}
        <button
          type="button"
          title="Editar"
          aria-label={`Editar ${rule.name}`}
          onClick={() => handlers.onEdit(rule)}
          className={`${ACTION} bg-white/[0.06] text-gray-300 hover:text-white`}
        >
          <PencilIcon className="size-3.5" />
        </button>
        <button
          type="button"
          title="Excluir"
          aria-label={`Excluir ${rule.name}`}
          onClick={() => handlers.onDelete(rule)}
          className={`${ACTION} bg-white/[0.06] text-rose-400 hover:bg-rose-500/15`}
        >
          <Trash2Icon className="size-3.5" />
        </button>
      </div>
    </li>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="pb-2 text-[12px] font-bold tracking-[0.08em] text-gray-500 uppercase">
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
    <section className="card flex flex-col gap-3 px-6 py-5 max-[767px]:px-5">
      <h2 className="font-geist text-[17px] font-semibold tracking-[-0.01em]">
        Gerenciar
      </h2>

      <div>
        <SectionLabel>Ativas · {active.length}</SectionLabel>
        {active.length === 0 ? (
          <p className="border-t border-white/[0.06] py-3 text-[13px] text-gray-500">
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
