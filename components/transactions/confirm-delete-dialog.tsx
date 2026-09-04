"use client";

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
    <div
      onClick={onCancel}
      className="fixed inset-0 z-40 flex items-center justify-center p-6"
      style={{ background: "var(--ww-shadow)" }}
    >
      <div
        role="alertdialog"
        aria-label="Excluir transação"
        onClick={(event) => event.stopPropagation()}
        className="flex w-full max-w-[380px] flex-col gap-4 rounded-2xl border border-ww-border bg-ww-card p-[26px]"
        style={{ boxShadow: "0 24px 60px var(--ww-shadow)" }}
      >
        <div className="text-[18px] font-extrabold text-ww-text">
          Excluir transação?
        </div>
        <p className="text-[14px] leading-relaxed text-ww-muted">
          <span className="font-bold text-ww-text-2">{name}</span> será removida
          permanentemente. Esta ação não pode ser desfeita.
        </p>

        <div className="mt-1.5 flex gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 cursor-pointer rounded-[12px] border border-ww-border bg-transparent p-[13px] text-[14px] font-bold text-ww-text-2 hover:border-ww-border-hover"
          >
            Cancelar
          </button>
          <button
            type="button"
            autoFocus
            disabled={pending}
            onClick={onConfirm}
            className="flex-1 cursor-pointer rounded-[12px] bg-ww-neg p-[13px] text-[14px] font-extrabold text-ww-on-accent disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Excluindo..." : "Excluir"}
          </button>
        </div>
      </div>
    </div>
  );
}
