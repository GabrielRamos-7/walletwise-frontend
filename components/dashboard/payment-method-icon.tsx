import {
  Banknote,
  CreditCard,
  FileText,
  Landmark,
  QrCode,
  Target,
  type LucideIcon,
} from "lucide-react";
import type { PaymentMethod } from "@/lib/labels";

/** One lucide glyph per method, as the design draws them. */
const METHOD_ICON: Record<PaymentMethod, LucideIcon> = {
  PIX: QrCode,
  CREDIT_CARD: CreditCard,
  DEBIT_CARD: CreditCard,
  BANK_TRANSFER: Landmark,
  BOLETO: FileText,
  GOAL_TRANSFER: Target,
};

/**
 * The 32px method tile from the design's transaction rows: emerald when the
 * money came in, neutral grey when it went out.
 */
export function PaymentMethodIcon({
  method,
  income = false,
}: {
  method: PaymentMethod;
  income?: boolean;
}) {
  const Icon = METHOD_ICON[method] ?? Banknote;

  return (
    <span
      aria-hidden
      className="row-span-2 flex size-8 items-center justify-center rounded-[10px] border border-white/10 bg-white/[0.04]"
      style={{ color: income ? "#34d399" : "#9ca3af" }}
    >
      <Icon size={15} />
    </span>
  );
}
