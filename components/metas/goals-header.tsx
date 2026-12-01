import { Plus } from "lucide-react";
import { formatBRL } from "@/lib/format";

export function GoalsHeader({
  headline,
  totalCurrent,
  totalTarget,
  onNewGoal,
}: {
  headline: string;
  totalCurrent: number;
  totalTarget: number;
  onNewGoal: () => void;
}) {
  const percent =
    totalTarget === 0 ? 0 : Math.round((totalCurrent / totalTarget) * 100);

  return (
    <header className="flex flex-wrap items-start justify-between gap-6">
      <div className="flex flex-col gap-3">
        <h1 className="font-geist text-[40px] leading-none font-light tracking-tight">
          Me<span className="cb-gradient-text">tas</span>
        </h1>
        <p className="max-w-[620px] text-[17px] text-pretty text-gray-300">
          {headline}
        </p>
        <p className="tnum text-[13px] text-gray-500">
          {formatBRL(totalCurrent)} acumulados de {formatBRL(totalTarget)} ·{" "}
          {percent}% do total desejado
        </p>
      </div>

      <button
        type="button"
        onClick={onNewGoal}
        data-ripple
        className="btn-primary flex items-center gap-2"
      >
        <Plus size={16} aria-hidden />
        Nova meta
      </button>
    </header>
  );
}
