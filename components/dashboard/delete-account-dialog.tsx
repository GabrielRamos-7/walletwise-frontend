"use client";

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
    <div
      onClick={onCancel}
      className="fixed inset-0 z-40 flex items-center justify-center p-6"
      style={{ background: "var(--ww-shadow)" }}
    >
      <div
        role="alertdialog"
        aria-label="Excluir conta"
        onClick={(event) => event.stopPropagation()}
        className="flex w-full max-w-[380px] flex-col gap-4 rounded-2xl border border-ww-border bg-ww-card p-[26px]"
        style={{ boxShadow: "0 24px 60px var(--ww-shadow)" }}
      >
        <div className="text-[18px] font-extrabold text-ww-text">
          Excluir {name}?
        </div>
        <p className="text-[14px] leading-relaxed text-ww-muted">
          As transações desta conta também serão excluídas permanentemente. Esta
          ação não pode ser desfeita.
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
            className="flex-1 cursor-pointer rounded-[12px] bg-ww-danger p-[13px] text-[14px] font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Excluindo..." : "Excluir"}
          </button>
        </div>
      </div>
    </div>
  );
}
