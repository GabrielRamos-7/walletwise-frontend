"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { SingleDateCalendar } from "@/components/transactions/calendar";
import { toast } from "@/components/ui/toast";
import { GoalGlyph, goalColorVar } from "./goal-icon";
import {
  GOAL_COLORS,
  GOAL_ICONS,
  type GoalColor,
  type GoalIcon,
  type GoalSummary,
} from "@/lib/goals";
import { formatBRL, formatDate } from "@/lib/format";

const POPOVER_HEIGHT = 300;
const POPOVER_WIDTH = 260;

/** Whole months from today to a deadline, floored at one. */
function monthsUntil(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  const now = new Date();
  const months =
    (year - now.getFullYear()) * 12 + (month - 1 - now.getMonth());

  return Math.max(1, day < now.getDate() ? months - 1 : months);
}

/**
 * One form for both creating and editing. Passing a `goal` switches it to edit
 * mode: the fields prefill from that row and submit PUTs to its id instead of
 * POSTing a new one — the same arrangement `TransactionFormModal` uses.
 */
export function NewGoalForm({
  goal,
  onDone,
}: {
  goal?: GoalSummary;
  onDone: () => void;
}) {
  const router = useRouter();
  const dateButtonRef = useRef<HTMLButtonElement>(null);
  const isEdit = goal !== undefined;

  const [name, setName] = useState(goal?.name ?? "");
  const [icon, setIcon] = useState<GoalIcon>(goal?.icon ?? "home");
  const [color, setColor] = useState<GoalColor>(goal?.color ?? "c1");
  const [target, setTarget] = useState(
    goal ? goal.targetAmount.replace(".", ",") : "",
  );
  const [initial, setInitial] = useState(
    goal ? goal.initialAmount.replace(".", ",") : "",
  );
  const [deadline, setDeadline] = useState<string | null>(
    goal?.deadline ? goal.deadline.slice(0, 10) : null,
  );
  const [noDeadline, setNoDeadline] = useState(
    isEdit && goal.deadline === null,
  );
  const [calOpen, setCalOpen] = useState(false);
  const [calPosition, setCalPosition] = useState({ top: 0, left: 0 });
  const [saving, setSaving] = useState(false);

  const targetValue = Number(target.replace(",", ".")) || 0;
  const initialValue = Number(initial.replace(",", ".")) || 0;
  const remaining = Math.max(0, targetValue - initialValue);
  const months = deadline && !noDeadline ? monthsUntil(deadline) : 12;
  const perMonth = remaining / months;

  const canSubmit = name.trim().length > 0 && targetValue > 0;

  function toggleCalendar() {
    if (calOpen) {
      setCalOpen(false);
      return;
    }

    const rect = dateButtonRef.current?.getBoundingClientRect();
    if (rect) {
      // The drawer is its own scroll container, so the popover is fixed and
      // measured from the trigger - same approach as the transaction modal.
      const openUp = rect.bottom + 6 + POPOVER_HEIGHT > window.innerHeight;
      setCalPosition({
        top: openUp
          ? Math.max(8, rect.top - 6 - POPOVER_HEIGHT)
          : rect.bottom + 6,
        left: Math.max(8, rect.right - POPOVER_WIDTH),
      });
    }
    setCalOpen(true);
  }

  async function submit() {
    if (!canSubmit || saving) return;
    setSaving(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/goals${isEdit ? `/${goal.id}` : ""}`,
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          // The session cookie lives on the API's origin.
          credentials: "include",
          body: JSON.stringify({
            name: name.trim(),
            icon,
            color,
            targetAmount: String(targetValue),
            initialAmount: String(initialValue),
            deadline: noDeadline ? null : deadline,
            // The form has no field for either, and the body schema defaults
            // status to ACTIVE when omitted - which would quietly reactivate a
            // COMPLETED goal on every edit.
            ...(isEdit && {
              description: goal.description,
              status: goal.status,
            }),
          }),
        },
      );

      if (!response.ok) throw new Error(String(response.status));

      onDone();
      toast.add({
        type: "success",
        title: isEdit ? `${name.trim()} atualizada` : `${name.trim()} criada`,
      });
      router.refresh();
    } catch {
      toast.add({
        type: "error",
        title: isEdit
          ? "Não foi possível salvar a meta"
          : "Não foi possível criar a meta",
        description: "Tente novamente.",
      });
      setSaving(false);
    }
  }

  const fieldClass =
    "w-full box-border rounded-[11px] border border-ww-border bg-ww-subtle px-3.5 py-2.5 text-[14px] text-ww-text focus:border-ww-accent focus:outline-none";
  const labelClass = "text-[11px] font-semibold text-ww-muted";

  return (
    <section className="ww-rise flex flex-col gap-5 rounded-2xl border border-ww-border bg-ww-card p-5">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="goal-name" className={labelClass}>
          Nome
        </label>
        <input
          id="goal-name"
          type="text"
          placeholder="Reforma da cozinha"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={fieldClass}
        />
      </div>

      <div className="grid grid-cols-[1fr_auto] gap-4">
        <div className="flex flex-col gap-1.5">
          <span className={labelClass}>Ícone</span>
          <div className="flex flex-wrap gap-1.5">
            {GOAL_ICONS.map((option) => {
              const selected = option === icon;
              return (
                <button
                  key={option}
                  type="button"
                  aria-label={option}
                  aria-pressed={selected}
                  onClick={() => setIcon(option)}
                  className="flex size-[42px] cursor-pointer items-center justify-center rounded-[12px] border"
                  style={
                    selected
                      ? {
                          borderColor: goalColorVar(color),
                          color: goalColorVar(color),
                          background: `color-mix(in oklab, ${goalColorVar(color)} 16%, var(--ww-subtle))`,
                        }
                      : {
                          borderColor: "var(--ww-border)",
                          color: "var(--ww-muted)",
                          background: "var(--ww-bg)",
                        }
                  }
                >
                  <GoalGlyph icon={option} size={20} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className={labelClass}>Cor</span>
          <div className="grid grid-cols-4 gap-1.5">
            {GOAL_COLORS.map((option) => (
              <button
                key={option}
                type="button"
                aria-label={option}
                aria-pressed={option === color}
                onClick={() => setColor(option)}
                className="size-[26px] cursor-pointer rounded-full"
                style={{
                  background: goalColorVar(option),
                  boxShadow:
                    option === color
                      ? "0 0 0 2px var(--ww-text)"
                      : undefined,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="goal-target" className={labelClass}>
            Objetivo
          </label>
          <input
            id="goal-target"
            type="text"
            inputMode="decimal"
            placeholder="9.000"
            value={target}
            onChange={(event) =>
              setTarget(event.target.value.replace(/[^0-9,.]/g, ""))
            }
            className={`${fieldClass} tabular-nums`}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="goal-initial" className={labelClass}>
            Já tenho
          </label>
          <input
            id="goal-initial"
            type="text"
            inputMode="decimal"
            placeholder="0"
            value={initial}
            onChange={(event) =>
              setInitial(event.target.value.replace(/[^0-9,.]/g, ""))
            }
            className={`${fieldClass} tabular-nums`}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className={labelClass}>Prazo</span>
        <div className="flex items-center gap-2">
          <button
            ref={dateButtonRef}
            type="button"
            disabled={noDeadline}
            aria-haspopup="dialog"
            aria-expanded={calOpen}
            onClick={toggleCalendar}
            className="flex h-11 flex-1 cursor-pointer items-center gap-2 rounded-[11px] border border-ww-border bg-ww-subtle px-3.5 text-left text-[13px] font-semibold text-ww-text disabled:cursor-not-allowed disabled:text-ww-disabled"
          >
            <span className="text-ww-accent-ink">
              <svg
                viewBox="0 0 24 24"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                aria-hidden
              >
                <rect x="3" y="5" width="18" height="16" rx="2.5" />
                <path d="M3 10h18M8 3v4M16 3v4" />
              </svg>
            </span>
            {noDeadline || !deadline
              ? "Escolher data"
              : `${formatDate(deadline)} · ${monthsUntil(deadline)} meses`}
          </button>

          <button
            type="button"
            aria-pressed={noDeadline}
            onClick={() => {
              setNoDeadline((value) => !value);
              setCalOpen(false);
            }}
            className={`h-11 shrink-0 cursor-pointer rounded-[11px] border px-3.5 text-[11px] font-bold ${
              noDeadline
                ? "border-ww-accent bg-ww-card text-ww-text"
                : "border-ww-border bg-transparent text-ww-muted hover:text-ww-text"
            }`}
          >
            Sem prazo
          </button>
        </div>

        {calOpen && !noDeadline && (
          <SingleDateCalendar
            value={deadline}
            disable="past"
            onPick={(iso) => {
              setDeadline(iso);
              setNoDeadline(false);
              setCalOpen(false);
            }}
            style={calPosition}
          />
        )}
      </div>

      <div className="flex flex-col gap-1.5 border-t border-ww-border-soft pt-4">
        <p className="text-[12px] leading-[1.5] text-ww-muted">
          {noDeadline || !deadline
            ? "Sem prazo, o ritmo é seu. Guardando este valor por mês você chega ao objetivo em um ano:"
            : `Para atingir ${formatBRL(targetValue)} até ${formatDate(deadline)}, reserve aproximadamente:`}
        </p>
        <span className="text-[26px] leading-none font-extrabold text-ww-accent-ink tabular-nums">
          {formatBRL(perMonth)}
          <span className="text-[13px] font-semibold">/mês</span>
        </span>
      </div>

      <button
        type="button"
        disabled={!canSubmit || saving}
        onClick={submit}
        className={
          canSubmit && !saving
            ? "cursor-pointer rounded-[12px] bg-ww-accent p-[13px] text-[14px] font-extrabold text-ww-on-accent hover:bg-ww-accent-hover"
            : "cursor-not-allowed rounded-[12px] bg-ww-subtle p-[13px] text-[14px] font-extrabold text-ww-disabled"
        }
      >
        {saving
          ? isEdit
            ? "Salvando..."
            : "Criando..."
          : isEdit
            ? "Salvar alterações"
            : "Criar meta"}
      </button>
    </section>
  );
}
