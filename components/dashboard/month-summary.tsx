import { formatBRL, formatMonthLabel, toMonthKey } from "@/lib/format";

/**
 * The two svgrepo trend arrows from `public/`, inlined so they inherit
 * `currentColor` — the tile tints them from the palette, the same arrangement
 * the payment-method icons use. Their `#000000` fill becomes `currentColor`;
 * the 25-unit viewBox is theirs, kept as-is.
 */
const TREND_UP =
  "M15.5 7.75C15.0858 7.75 14.75 8.08579 14.75 8.5C14.75 8.91421 15.0858 9.25 15.5 9.25V7.75ZM19.5 9.25C19.9142 9.25 20.25 8.91421 20.25 8.5C20.25 8.08579 19.9142 7.75 19.5 7.75V9.25ZM20.25 8.5C20.25 8.08579 19.9142 7.75 19.5 7.75C19.0858 7.75 18.75 8.08579 18.75 8.5H20.25ZM18.75 12.5C18.75 12.9142 19.0858 13.25 19.5 13.25C19.9142 13.25 20.25 12.9142 20.25 12.5H18.75ZM20.0303 9.03033C20.3232 8.73744 20.3232 8.26256 20.0303 7.96967C19.7374 7.67678 19.2626 7.67678 18.9697 7.96967L20.0303 9.03033ZM12.5 15.5L11.9697 16.0303C12.2626 16.3232 12.7374 16.3232 13.0303 16.0303L12.5 15.5ZM9.5 12.5L10.0303 11.9697C9.73744 11.6768 9.26256 11.6768 8.96967 11.9697L9.5 12.5ZM4.96967 15.9697C4.67678 16.2626 4.67678 16.7374 4.96967 17.0303C5.26256 17.3232 5.73744 17.3232 6.03033 17.0303L4.96967 15.9697ZM15.5 9.25H19.5V7.75H15.5V9.25ZM18.75 8.5V12.5H20.25V8.5H18.75ZM18.9697 7.96967L11.9697 14.9697L13.0303 16.0303L20.0303 9.03033L18.9697 7.96967ZM13.0303 14.9697L10.0303 11.9697L8.96967 13.0303L11.9697 16.0303L13.0303 14.9697ZM8.96967 11.9697L4.96967 15.9697L6.03033 17.0303L10.0303 13.0303L8.96967 11.9697Z";

const TREND_DOWN =
  "M10 16.75C10.4142 16.75 10.75 16.4142 10.75 16C10.75 15.5858 10.4142 15.25 10 15.25V16.75ZM6 15.25C5.58579 15.25 5.25 15.5858 5.25 16C5.25 16.4142 5.58579 16.75 6 16.75V15.25ZM5.25 16C5.25 16.4142 5.58579 16.75 6 16.75C6.41421 16.75 6.75 16.4142 6.75 16H5.25ZM6.75 12C6.75 11.5858 6.41421 11.25 6 11.25C5.58579 11.25 5.25 11.5858 5.25 12H6.75ZM5.46967 15.4697C5.17678 15.7626 5.17678 16.2374 5.46967 16.5303C5.76256 16.8232 6.23744 16.8232 6.53033 16.5303L5.46967 15.4697ZM13 9L13.5303 8.46967C13.2374 8.17678 12.7626 8.17678 12.4697 8.46967L13 9ZM16 12L15.4697 12.5303C15.7626 12.8232 16.2374 12.8232 16.5303 12.5303L16 12ZM20.5303 8.53033C20.8232 8.23744 20.8232 7.76256 20.5303 7.46967C20.2374 7.17678 19.7626 7.17678 19.4697 7.46967L20.5303 8.53033ZM10 15.25H6V16.75H10V15.25ZM6.75 16V12H5.25V16H6.75ZM6.53033 16.5303L13.5303 9.53033L12.4697 8.46967L5.46967 15.4697L6.53033 16.5303ZM12.4697 9.53033L15.4697 12.5303L16.5303 11.4697L13.5303 8.46967L12.4697 9.53033ZM16.5303 12.5303L20.5303 8.53033L19.4697 7.46967L15.4697 11.4697L16.5303 12.5303Z";

function Box({
  label,
  value,
  sign,
  path,
  color,
  tint,
}: {
  label: string;
  value: number;
  sign: string;
  path: string;
  color: string;
  tint: string;
}) {
  return (
    <div className="flex items-center gap-3.5 rounded-2xl border border-ww-border bg-ww-card p-5">
      <span
        aria-hidden
        className="flex size-[38px] shrink-0 items-center justify-center rounded-[10px] border border-ww-border-soft"
        style={{ background: tint, color }}
      >
        <svg viewBox="0 -0.5 25 25" className="size-[19px]">
          <path fill="currentColor" d={path} />
        </svg>
      </span>

      <div className="flex min-w-0 flex-col gap-1">
        <span className="text-[13px] font-semibold text-ww-muted">{label}</span>
        <span className="text-[22px] font-extrabold tracking-[-0.02em] whitespace-nowrap text-ww-text tabular-nums">
          {sign} {formatBRL(value)}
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
        path={TREND_UP}
        color="var(--ww-accent-ink)"
        tint="color-mix(in oklab, var(--ww-accent) 12%, var(--ww-subtle))"
      />
      <Box
        label={`Despesas · ${month}`}
        value={Number(expenses)}
        sign="−"
        path={TREND_DOWN}
        color="var(--ww-neg)"
        tint="color-mix(in oklab, var(--ww-neg) 12%, var(--ww-subtle))"
      />
    </div>
  );
}
