import { PASSWORD_RULES } from "@/lib/validations/auth";

/** Live checklist of the password rules, ticked as the user types. */
export function PasswordRules({ id, password }: { id?: string; password: string }) {
  return (
    <ul id={id} className="flex flex-col gap-[6px] pt-[4px]">
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(password);
        return (
          <li
            key={rule.id}
            className={`flex items-center gap-[9px] text-[13px] font-semibold transition-colors duration-[160ms] ${
              met ? "text-ww-success" : "text-ww-muted"
            }`}
          >
            <span aria-hidden="true" className="inline-flex w-[14px] justify-center text-[12px]">
              {met ? "✓" : "•"}
            </span>
            {rule.label}
            <span className="sr-only">{met ? " (atendido)" : " (pendente)"}</span>
          </li>
        );
      })}
    </ul>
  );
}
