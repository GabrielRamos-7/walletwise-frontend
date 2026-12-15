import { Sidebar } from "@/components/sidebar";
import { AssinaturaScreen } from "@/components/assinatura/assinatura-screen";

export default function Subscriptions() {
  return (
    <div className="relative z-10 font-body grid min-h-screen grid-cols-[248px_1fr] text-ww-text max-[767px]:grid-cols-1">
      <Sidebar active="/subscriptions" />

      <AssinaturaScreen />
    </div>
  );
}
