import { TrendingDown, TrendingUp } from "lucide-react";
import { CountUp } from "@/components/count-up";
import { formatMonthLabel, toMonthKey } from "@/lib/format";

function Box({
  label,
  value,
  sign,
  up,
}: {
  label: string;
  value: number;
  sign: string;
  up: boolean;
}) {
  const color = up ? "#34d399" : "#f43f5e";
  const Icon = up ? TrendingUp : TrendingDown;

  return (
    <div className="card group flex items-center gap-3.5 p-5">
      <span
        aria-hidden
        className="flex size-[40px] shrink-0 items-center justify-center rounded-[11px] border border-white/10 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110"
        style={{
          background: `color-mix(in oklab, ${color} 14%, transparent)`,
          color,
          boxShadow: `0 0 22px -6px ${color}`,
        }}
      >
        <Icon size={20} />
      </span>

      <div className="flex min-w-0 flex-col gap-1">
        <span className="text-[13px] font-semibold text-gray-400">{label}</span>
        <span className="font-geist tnum text-[24px] font-light tracking-[-0.02em] whitespace-nowrap">
          <span className="text-gray-500">{sign}</span>{" "}
          <CountUp value={value} duration={1.3} />
        </span>
      </div>
    </div>
  );
}

/**
 * Ganhos and Despesas for the calendar month in progress. Sits between the
 * accounts card and the charts: the charts answer "over time", these answer
 * "where am I right now", so they deliberately ignore the chart date controls.
 */
export function MonthSummary({
  earnings,
  expenses,
}: {
  earnings: string;
  expenses: string;
}) {
  const month = formatMonthLabel(toMonthKey(new Date()));

  return (
    <div className="grid grid-cols-2 gap-[18px] max-[1023px]:grid-cols-1">
      <Box
        label={`Ganhos · ${month}`}
        value={Number(earnings)}
        sign="+"
        up
      />
      <Box
        label={`Despesas · ${month}`}
        value={Number(expenses)}
        sign="−"
        up={false}
      />
    </div>
  );
}
