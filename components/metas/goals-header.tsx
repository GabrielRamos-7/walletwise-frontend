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
      <div className="flex flex-col gap-2">
        <h1 className="text-[32px] font-extrabold tracking-tight">Metas</h1>
        <p className="max-w-[620px] text-[17px] text-pretty text-ww-text-2">
          {headline}
        </p>
        <p className="text-[13px] text-ww-muted">
          {formatBRL(totalCurrent)} acumulados de {formatBRL(totalTarget)} ·{" "}
          {percent}% do total desejado
        </p>
      </div>

      <button
        type="button"
        onClick={onNewGoal}
        className="flex cursor-pointer items-center gap-2 rounded-[12px] bg-ww-accent px-5 py-3 text-[14px] font-bold text-ww-on-accent hover:bg-ww-accent-hover"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          aria-hidden
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
        Nova meta
      </button>
    </header>
  );
}
