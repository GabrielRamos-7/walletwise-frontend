"use client";

import { TriangleAlert } from "lucide-react";
import { ModalShell } from "@/components/ui/modal-shell";

/** Confirmation box for deleting a transaction. Deleting is irreversible and
 *  there is no undo, so it asks before firing. */
export function ConfirmDeleteDialog({
  name,
  pending,
  onConfirm,
  onCancel,
}: {
  name: string;
  pending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <ModalShell
      onClose={onCancel}
      label="Excluir transação"
      role="alertdialog"
      maxWidth={400}
      tone="danger"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-rose-500/25 bg-rose-500/10 text-rose-400">
        <TriangleAlert size={22} aria-hidden />
      </span>
      <div>
        <h3 className="font-geist mb-2 text-2xl font-semibold tracking-tight">
          Excluir transação?
        </h3>
        <p className="text-sm leading-relaxed font-light text-gray-400">
          <b className="font-semibold text-white">{name}</b> será removida
          permanentemente. Esta ação não pode ser desfeita.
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
          className="btn-danger flex-1 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Excluindo..." : "Excluir"}
        </button>
      </div>
    </ModalShell>
  );
}
