import { PASSWORD_RULES } from "@/lib/validations/auth";

/** Live checklist of the password rules, ticked as the user types. */
export function PasswordRules({ id, password }: { id?: string; password: string }) {
  return (
    <ul id={id} className="flex flex-col gap-[8px] pt-[6px]">
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(password);
        return (
          <li key={rule.id} className={`rule ${met ? "met" : ""}`}>
            <span aria-hidden="true" className="dot">
              {met ? "✓" : ""}
            </span>
            {rule.label}
            <span className="sr-only">{met ? " (atendido)" : " (pendente)"}</span>
          </li>
        );
      })}
    </ul>
  );
}
