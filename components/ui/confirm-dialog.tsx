"use client";

import { Pause, TriangleAlert } from "lucide-react";
import { ModalShell } from "@/components/ui/modal-shell";
import { useEscape } from "@/components/ui/use-escape";

/**
 * The pause and delete confirmations. Same box as the transactions page's
 * delete dialog; only the copy and the confirm button's colour change.
 */
export function ConfirmDialog({
  title,
  children,
  confirmLabel,
  pendingLabel,
  tone,
  pending,
  onConfirm,
  onCancel,
}: {
  title: string;
  children: React.ReactNode;
  confirmLabel: string;
  pendingLabel: string;
  /** Accent for a reversible pause, danger for an irreversible delete. */
  tone: "accent" | "danger";
  pending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEscape(onCancel);

  const danger = tone === "danger";
  const Icon = danger ? TriangleAlert : Pause;

  return (
    <ModalShell
      onClose={onCancel}
      label={title}
      role="alertdialog"
      maxWidth={400}
      tone={danger ? "danger" : "accent"}
    >
      <span
        className={`flex h-12 w-12 items-center justify-center rounded-full border ${
          danger
            ? "border-rose-500/25 bg-rose-500/10 text-rose-400"
            : "border-emerald-400/25 bg-emerald-500/10 text-emerald-400"
        }`}
      >
        <Icon size={22} aria-hidden />
      </span>
      <div>
        <h3 className="font-geist mb-2 text-2xl font-semibold tracking-tight">
          {title}
        </h3>
        <p className="text-sm leading-relaxed font-light text-gray-400">
          {children}
        </p>
      </div>

      <div className="flex gap-3">
        <button type="button" onClick={onCancel} className="btn-ghost flex-1">
          Cancelar
        </button>
        <button
          type="button"
          autoFocus
          disabled={pending}
          onClick={onConfirm}
          data-ripple
          className={`flex-1 disabled:cursor-not-allowed disabled:opacity-60 ${
            danger ? "btn-danger" : "btn-primary"
          }`}
        >
          {pending ? pendingLabel : confirmLabel}
        </button>
      </div>
    </ModalShell>
  );
}
