"use client";

import { X } from "lucide-react";
import { PencilIcon, RepeatIcon, Trash2Icon } from "lucide-react";
import { formatBRL, formatSigned } from "@/lib/format";
import { categoryLabels, recurrenceFrequencyLabels } from "@/lib/labels";
import {
  colorVar,
  shortDate,
  signedValue,
  type CalendarEvent,
  type CalendarResponse,
  type CalendarTransaction,
  type Span,
} from "@/lib/calendar";

export const POPOVER_WIDTH = 300;

function heading(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return {
    weekday: date.toLocaleDateString("pt-BR", { weekday: "long" }),
    title: `${day} de ${date.toLocaleDateString("pt-BR", { month: "long" })}`,
  };
}

function spanMeta(span: Span) {
  if (span.kind === "goal") {
    return `Meta · prazo ${shortDate(span.end)} ${span.end.slice(0, 4)}`;
  }
  return span.start === span.end
    ? `Evento · ${shortDate(span.start)}`
    : `Evento · ${shortDate(span.start)} – ${shortDate(span.end)}`;
}

/** "↻ Mensal", "↻ Mensal · previsto" or plain "previsto". */
function Tag({ transaction }: { transaction: CalendarTransaction }) {
  if (!transaction.frequency && !transaction.projected) return null;

  return (
    <span className="flex shrink-0 items-center gap-1 text-[11px] font-bold text-gray-500">
      {transaction.frequency && (
        <>
          <RepeatIcon aria-hidden className="size-3" />
          {recurrenceFrequencyLabels[transaction.frequency]}
        </>
      )}
      {transaction.frequency && transaction.projected && " · "}
      {transaction.projected && "previsto"}
    </span>
  );
}

/**
 * Everything on one day: the events and goals covering it, its transactions
 * (real and "previsto") and the day's net. Event rows carry edit and delete.
 */
export function DayPopover({
  iso,
  data,
  spans,
  position,
  onClose,
  onAddTransaction,
  onAddEvent,
  onEditEvent,
  onDeleteEvent,
}: {
  iso: string;
  data: CalendarResponse;
  spans: Span[];
  position: { top: number; left: number };
  onClose: () => void;
  onAddTransaction: () => void;
  onAddEvent: () => void;
  onEditEvent: (event: CalendarEvent) => void;
  onDeleteEvent: (event: CalendarEvent) => void;
}) {
  const { weekday, title } = heading(iso);
  const covering = spans.filter((span) => span.start <= iso && span.end >= iso);
  const day = data.transactions[iso];
  const transactions = [...(day?.transactions ?? [])].sort(
    (a, b) => Number(b.amount) - Number(a.amount),
  );
  const eventsById = new Map(data.events.map((event) => [event.id, event]));

  return (
    <div
      role="dialog"
      aria-label={title}
      data-keep
      className="dpop"
      style={{ ...position, width: POPOVER_WIDTH }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-[11px] font-bold tracking-[0.08em] text-gray-500 uppercase">
            {weekday}
          </span>
          <span className="font-geist text-[19px] font-semibold">{title}</span>
        </div>
        <button
          type="button"
          aria-label="Fechar"
          onClick={onClose}
          className="icon-btn"
        >
          <X size={15} aria-hidden />
        </button>
      </div>

      {covering.length > 0 && (
        <ul className="flex flex-col gap-2.5">
          {covering.map((span) => {
            const event =
              span.kind === "event" ? eventsById.get(span.id) : undefined;

            return (
              <li
                key={`${span.kind}-${span.id}`}
                className="flex items-center gap-2.5"
              >
                <span
                  aria-hidden
                  className="h-8 w-[3px] shrink-0 rounded-full"
                  style={{ background: colorVar(span.color) }}
                />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[13px] font-bold">
                    {span.name}
                  </span>
                  <span className="text-[11px] text-gray-400">
                    {spanMeta(span)}
                  </span>
                </div>
                {event && (
                  <div className="flex gap-1">
                    <button
                      type="button"
                      title="Editar"
                      aria-label={`Editar ${event.title}`}
                      onClick={() => onEditEvent(event)}
                      className="icon-btn"
                    >
                      <PencilIcon className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Excluir"
                      aria-label={`Excluir ${event.title}`}
                      onClick={() => onDeleteEvent(event)}
                      className="icon-btn danger"
                    >
                      <Trash2Icon className="size-3.5" />
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {transactions.length > 0 && (
        <>
          <ul className="flex max-h-[240px] flex-col overflow-y-auto">
            {transactions.map((transaction) => {
              const value = signedValue(transaction);

              return (
                <li
                  key={transaction.id}
                  className="flex flex-col gap-0.5 border-t border-white/[0.07] py-2 first:border-t-0"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate text-[13px] font-semibold">
                      {transaction.name}
                    </span>
                    <span
                      className={`tnum shrink-0 text-[13px] font-extrabold ${
                        transaction.type === "DEPOSIT" ? "cb-acc" : ""
                      }`}
                    >
                      {value === null
                        ? formatBRL(Number(transaction.amount))
                        : formatSigned(value)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate text-[11px] text-gray-400">
                      {categoryLabels[transaction.category]} ·{" "}
                      {transaction.accountName}
                    </span>
                    <Tag transaction={transaction} />
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center justify-between border-t border-white/10 pt-3">
            <span className="text-[13px] font-bold text-gray-300">
              Saldo do dia
            </span>
            <span className="tnum text-[14px] font-extrabold">
              {formatSigned(Number(day!.total))}
            </span>
          </div>
        </>
      )}

      {covering.length === 0 && transactions.length === 0 && (
        <p className="text-[13px] leading-[1.6] text-gray-400">
          Nada registrado neste dia.
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onAddTransaction}
          className="btn-ghost flex-1 !py-2 !text-[12px]"
        >
          + Transação
        </button>
        <button
          type="button"
          onClick={onAddEvent}
          className="btn-ghost flex-1 !py-2 !text-[12px]"
        >
          + Evento
        </button>
      </div>
    </div>
  );
}
