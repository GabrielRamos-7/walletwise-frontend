"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { SingleDateCalendar } from "@/components/transactions/calendar";
import { toast } from "@/components/ui/toast";
import { useEscape } from "@/components/ui/use-escape";
import { formatDate } from "@/lib/format";
import {
  colorVar,
  EVENT_COLORS,
  isoDay,
  type CalendarEvent,
  type EventColor,
} from "@/lib/calendar";

const PICKER_HEIGHT = 300;
const PICKER_WIDTH = 260;

type Field = "start" | "end";

/**
 * Novo / Editar evento - the design's own form, which the task keeps. Both
 * dates may be past or future; the end picker cannot go before the start.
 */
export function EventFormModal({
  event,
  initialDate,
  defaultColor,
  onClose,
}: {
  event?: CalendarEvent;
  /** The day it was opened from; a new event starts and ends there. */
  initialDate: string;
  defaultColor: EventColor;
  onClose: () => void;
}) {
  const router = useRouter();
  const isEdit = event !== undefined;
  const startRef = useRef<HTMLButtonElement>(null);
  const endRef = useRef<HTMLButtonElement>(null);

  const [title, setTitle] = useState(event?.title ?? "");
  const [start, setStart] = useState(
    event ? isoDay(event.startDate) : initialDate,
  );
  const [end, setEnd] = useState(event ? isoDay(event.endDate) : initialDate);
  const [color, setColor] = useState<EventColor>(event?.color ?? defaultColor);
  const [picker, setPicker] = useState<{
    field: Field;
    top: number;
    left: number;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Escape closes the open picker first, then the modal.
  useEscape(() => (picker ? setPicker(null) : onClose()));

  const rangeInvalid = end < start;
  const canSubmit = title.trim() !== "" && !rangeInvalid;

  /** Same fixed-position popover as the transaction form, flipping up near the bottom. */
  function togglePicker(field: Field) {
    if (picker?.field === field) {
      setPicker(null);
      return;
    }
    const rect = (
      field === "start" ? startRef : endRef
    ).current?.getBoundingClientRect();
    if (!rect) return;
    const openUp = rect.bottom + 6 + PICKER_HEIGHT > window.innerHeight;
    setPicker({
      field,
      top: openUp ? Math.max(8, rect.top - 6 - PICKER_HEIGHT) : rect.bottom + 6,
      left: Math.max(
        8,
        Math.min(rect.left, window.innerWidth - PICKER_WIDTH - 8),
      ),
    });
  }

  function pick(iso: string) {
    if (picker?.field === "start") {
      setStart(iso);
      // A start after the end drags the end along with it.
      if (iso > end) setEnd(iso);
    } else {
      setEnd(iso);
    }
    setPicker(null);
  }

  async function submit() {
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/calendar/events${isEdit ? `/${event.id}` : ""}`,
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          // The session cookie lives on the API's origin.
          credentials: "include",
          body: JSON.stringify({
            title: title.trim(),
            startDate: start,
            endDate: end,
            color,
          }),
        },
      );

      if (!response.ok) throw new Error(String(response.status));

      onClose();
      toast.add({
        type: "success",
        title: isEdit ? "Evento atualizado" : "Evento criado",
        description: title.trim(),
      });
      router.refresh();
    } catch {
      setError("Não foi possível salvar o evento. Tente novamente.");
      setSubmitting(false);
    }
  }

  const labelClass = "text-[12px] font-semibold text-ww-text-2";
  const dateButton = (invalid: boolean) =>
    `box-border flex h-11 w-full cursor-pointer items-center justify-between rounded-[12px] border bg-ww-subtle px-3.5 text-left text-[14px] font-semibold text-ww-text ${
      invalid ? "border-ww-danger" : "border-ww-border"
    }`;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-6"
      style={{ background: "var(--ww-shadow)" }}
    >
      <div
        role="dialog"
        aria-label={isEdit ? "Editar evento" : "Novo evento"}
        onClick={(clickEvent) => {
          clickEvent.stopPropagation();
          setPicker(null);
        }}
        className="flex max-h-[90vh] w-full max-w-[380px] flex-col gap-5 overflow-y-auto rounded-2xl border border-ww-border bg-ww-card p-[26px]"
        style={{ boxShadow: "0 24px 60px var(--ww-shadow)" }}
      >
        <div className="flex items-center justify-between">
          <div className="text-[18px] font-extrabold text-ww-text">
            {isEdit ? "Editar evento" : "Novo evento"}
          </div>
          <button
            type="button"
            aria-label="Fechar"
            onClick={onClose}
            className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-[15px] text-ww-muted hover:bg-ww-subtle hover:text-ww-text"
          >
            ✕
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="ev-name" className={labelClass}>
            Nome
          </label>
          <input
            id="ev-name"
            type="text"
            autoFocus
            placeholder="Ex: Viagem a Florianópolis"
            value={title}
            onChange={(changeEvent) => setTitle(changeEvent.target.value)}
            className="box-border w-full rounded-[12px] border border-ww-border bg-ww-subtle px-3.5 py-3 text-[14px] text-ww-text focus:border-ww-accent focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="grid grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1.5">
              <span className={labelClass}>Começa em</span>
              <button
                ref={startRef}
                type="button"
                aria-haspopup="dialog"
                aria-expanded={picker?.field === "start"}
                onClick={(clickEvent) => {
                  clickEvent.stopPropagation();
                  togglePicker("start");
                }}
                className={dateButton(false)}
              >
                <span>{formatDate(start)}</span>
                <span aria-hidden className="text-[12px] text-ww-muted">
                  ▾
                </span>
              </button>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className={labelClass}>Termina em</span>
              <button
                ref={endRef}
                type="button"
                aria-haspopup="dialog"
                aria-expanded={picker?.field === "end"}
                onClick={(clickEvent) => {
                  clickEvent.stopPropagation();
                  togglePicker("end");
                }}
                className={dateButton(rangeInvalid)}
              >
                <span>{formatDate(end)}</span>
                <span aria-hidden className="text-[12px] text-ww-muted">
                  ▾
                </span>
              </button>
            </div>
          </div>
          {rangeInvalid && (
            <p className="text-[12px] text-ww-danger">
              O término precisa ser no mesmo dia ou depois do início.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <span id="ev-color" className={labelClass}>
            Cor
          </span>
          <div
            role="radiogroup"
            aria-labelledby="ev-color"
            className="flex flex-wrap gap-2.5"
          >
            {EVENT_COLORS.map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={option === color}
                aria-label={option}
                onClick={() => setColor(option)}
                className="flex size-[30px] cursor-pointer items-center justify-center rounded-full"
                style={{
                  boxShadow: `inset 0 0 0 2px ${option === color ? colorVar(option) : "transparent"}`,
                }}
              >
                <span
                  aria-hidden
                  className="size-5 rounded-full"
                  style={{ background: colorVar(option) }}
                />
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p role="alert" className="text-[13px] text-ww-neg">
            {error}
          </p>
        )}

        <div className="mt-1.5 flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 cursor-pointer rounded-[12px] border border-ww-border bg-transparent p-[13px] text-[14px] font-bold text-ww-text-2 hover:border-ww-border-hover"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!canSubmit || submitting}
            onClick={submit}
            className={
              canSubmit && !submitting
                ? "flex-1 cursor-pointer rounded-[12px] bg-ww-accent p-[13px] text-[14px] font-extrabold text-ww-on-accent hover:bg-ww-accent-hover"
                : "flex-1 cursor-not-allowed rounded-[12px] bg-ww-subtle p-[13px] text-[14px] font-extrabold text-ww-disabled"
            }
          >
            {submitting
              ? "Salvando..."
              : isEdit
                ? "Salvar alterações"
                : "Criar evento"}
          </button>
        </div>

        {picker && (
          <SingleDateCalendar
            key={picker.field}
            value={picker.field === "start" ? start : end}
            disable="none"
            min={picker.field === "end" ? start : undefined}
            onPick={pick}
            style={{ top: picker.top, left: picker.left }}
          />
        )}
      </div>
    </div>
  );
}
