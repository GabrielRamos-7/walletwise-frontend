/** The 3-bar indicator of the password reset flow (steps 0–2). */
export function StepProgress({ step }: { step: number }) {
  return (
    <div
      role="progressbar"
      aria-label={`Etapa ${step + 1} de 3`}
      aria-valuemin={1}
      aria-valuemax={3}
      aria-valuenow={step + 1}
      className="flex gap-[6px]"
    >
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className={`h-[4px] w-[28px] rounded-full transition-colors duration-[240ms] ${
            i <= step ? "bg-ww-accent" : "bg-ww-border"
          }`}
        />
      ))}
    </div>
  );
}
