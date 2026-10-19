"use client";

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

  return (
    <div
      onClick={onCancel}
      className="fixed inset-0 z-40 flex items-center justify-center p-6"
      style={{ background: "var(--ww-shadow)" }}
    >
      <div
        role="alertdialog"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
        className="flex w-full max-w-[380px] flex-col gap-3.5 rounded-[18px] border border-ww-border bg-ww-card p-6"
        style={{ boxShadow: "0 24px 60px var(--ww-shadow)" }}
      >
        <div className="text-[18px] font-extrabold text-ww-text">{title}</div>
        <p className="text-[14px] leading-normal text-ww-text-2">{children}</p>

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
            className={`flex-1 cursor-pointer rounded-[12px] p-[13px] text-[14px] font-extrabold disabled:cursor-not-allowed disabled:opacity-60 ${
              tone === "danger"
                ? "bg-ww-danger text-white"
                : "bg-ww-accent text-ww-on-accent hover:bg-ww-accent-hover"
            }`}
          >
            {pending ? pendingLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
