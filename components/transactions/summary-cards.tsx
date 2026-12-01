import { TrendingDown, TrendingUp, Wallet, type LucideIcon } from "lucide-react";
import { CountUp } from "@/components/count-up";
import type { TransactionsSummary } from "@/lib/api/transactions";

/** Ratio string -> "↑ 12,3%". Sub-0.05% reads as flat rather than as noise. */
function formatDelta(ratio: string) {
  const percent = Number(ratio) * 100;
  const rounded = Math.abs(percent) < 0.05 ? 0 : percent;
  const arrow = rounded > 0 ? "↑" : rounded < 0 ? "↓" : "=";
  return {
    text: `${arrow} ${Math.abs(rounded).toFixed(1).replace(".", ",")}%`,
    direction: Math.sign(rounded),
  };
}

function deltaColor(direction: number, upIsGood: boolean) {
  if (direction === 0) return "text-gray-500";
  return direction > 0 === upIsGood ? "text-emerald-400" : "text-rose-400";
}

function Card({
  label,
  value,
  valueClassName,
  change,
  upIsGood,
  icon: Icon,
  tone,
  format,
}: {
  label: string;
  value: number;
  valueClassName?: string;
  change: string | null;
  upIsGood: boolean;
  icon: LucideIcon;
  tone: string;
  format: "income" | "expense" | "result";
}) {
  const delta = change === null ? null : formatDelta(change);

  return (
    <div className="card group flex flex-col gap-[7px] p-[22px]">
      <div className="flex items-center justify-between">
        <div className="text-[13px] font-semibold text-gray-400">{label}</div>
        <span
          className="flex size-8 items-center justify-center rounded-[10px] border border-white/10 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110"
          style={{
            color: tone,
            background: `color-mix(in oklab, ${tone} 12%, transparent)`,
          }}
        >
          <Icon size={16} aria-hidden />
        </span>
      </div>
      <CountUp
        value={value}
        format={format}
        duration={1.1}
        className={`font-geist tnum text-[26px] font-light tracking-[-0.02em] whitespace-nowrap ${valueClassName ?? ""}`}
      />
      {/* No delta line at all when there is no baseline — a "0%" would claim a
          comparison the API did not make. */}
      {delta && (
        <div
          className={`flex items-center gap-1.5 text-[12px] font-bold ${deltaColor(delta.direction, upIsGood)}`}
        >
          <span>{delta.text}</span>
          <span className="font-semibold text-gray-500">
            vs. período anterior
          </span>
        </div>
      )}
    </div>
  );
}

export function SummaryCards({ summary }: { summary: TransactionsSummary }) {
  const earnings = Number(summary.earnings);
  const expenses = Number(summary.expenses);
  const total = Number(summary.total);

  return (
    <div
      data-sum-grid
      className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(232px,1fr))] max-[767px]:grid-cols-1"
    >
      <Card
        label="Ganhos"
        value={earnings}
        change={summary.earningsChange}
        upIsGood
        icon={TrendingUp}
        tone="#34d399"
        format="income"
      />
      <Card
        label="Despesas"
        value={expenses}
        valueClassName="text-gray-300"
        change={summary.expensesChange}
        upIsGood={false}
        icon={TrendingDown}
        tone="#f43f5e"
        format="expense"
      />
      <Card
        label="Resultado do período"
        value={total}
        valueClassName={total < 0 ? "text-rose-400" : ""}
        change={summary.totalChange}
        upIsGood={total >= 0}
        icon={Wallet}
        tone="#22d3ee"
        format="result"
      />
    </div>
  );
}
