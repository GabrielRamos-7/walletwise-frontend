"use client";

import { TriangleAlert } from "lucide-react";
import { ModalShell } from "@/components/ui/modal-shell";

/**
 * Deleting an account cascades to its transactions in the database, so the copy
 * says so outright rather than repeating the design's "transactions stay in
 * history" line, which the schema does not actually deliver.
 */
export function DeleteAccountDialog({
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
      label="Excluir conta"
      role="alertdialog"
      maxWidth={400}
      tone="danger"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-rose-500/25 bg-rose-500/10 text-rose-400">
        <TriangleAlert size={22} aria-hidden />
      </span>
      <div>
        <h3 className="font-geist mb-2 text-2xl font-semibold tracking-tight">
          Excluir {name}?
        </h3>
        <p className="text-sm leading-relaxed font-light text-gray-400">
          As transações desta conta também serão excluídas permanentemente. Esta
          ação não pode ser desfeita.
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
