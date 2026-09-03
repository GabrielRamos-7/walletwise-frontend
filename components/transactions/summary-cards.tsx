import type { TransactionsSummary } from "@/lib/api/transactions";
import { formatBRL } from "@/lib/format";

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
  if (direction === 0) return "text-ww-muted-2";
  return direction > 0 === upIsGood ? "text-ww-accent-ink" : "text-ww-neg";
}

function Card({
  label,
  value,
  valueClassName,
  change,
  upIsGood,
}: {
  label: string;
  value: string;
  valueClassName?: string;
  change: string | null;
  upIsGood: boolean;
}) {
  const delta = change === null ? null : formatDelta(change);

  return (
    <div className="flex flex-col gap-[7px] rounded-[12px] border border-ww-border bg-ww-card p-[22px]">
      <div className="text-[13px] font-semibold text-ww-muted">{label}</div>
      <div
        className={`text-[22px] font-extrabold tracking-[-0.02em] whitespace-nowrap ${valueClassName ?? ""}`}
      >
        {value}
      </div>
      {/* No delta line at all when there is no baseline — a "0%" would claim a
          comparison the API did not make. */}
      {delta && (
        <div
          className={`flex items-center gap-1.5 text-[12px] font-bold ${deltaColor(delta.direction, upIsGood)}`}
        >
          <span>{delta.text}</span>
          <span className="font-semibold text-ww-muted-2">
            vs. mês anterior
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
        label="Entradas"
        value={`+ ${formatBRL(earnings)}`}
        change={summary.earningsChange}
        upIsGood
      />
      <Card
        label="Saídas"
        value={`- ${formatBRL(expenses)}`}
        valueClassName="text-ww-muted-2"
        change={summary.expensesChange}
        upIsGood={false}
      />
      <Card
        label="Resultado do mês"
        value={`${total < 0 ? "-" : "+"} ${formatBRL(Math.abs(total))}`}
        change={summary.totalChange}
        upIsGood={total >= 0}
      />
    </div>
  );
}
