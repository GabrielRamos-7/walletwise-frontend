"use client";

import { RepeatIcon } from "lucide-react";

/**
 * No rules at all, active or paused. The summary, strip and lists are replaced
 * outright rather than shown empty - there is one useful action here.
 */
const CHIPS = [
  { label: "Aluguel", color: "var(--ww-c5)" },
  { label: "Salário", color: "var(--ww-c1)" },
  { label: "Assinaturas", color: "var(--ww-c6)" },
  { label: "Academia", color: "var(--ww-c7)" },
  { label: "IPVA", color: "var(--ww-c8)" },
];

export function EmptyRecorrentes({ onCreate }: { onCreate: () => void }) {
  return (
    <section className="card flex flex-col items-start gap-[22px] px-10 py-12 max-[767px]:px-6 max-[767px]:py-9">
      <span
        aria-hidden
        className="cb-acc flex size-[46px] items-center justify-center rounded-[14px] border border-white/10 bg-white/[0.05]"
      >
        <RepeatIcon className="size-[22px]" strokeWidth={1.8} />
      </span>

      <div className="flex flex-col gap-2.5">
        <h2 className="font-geist text-[26px] font-light tracking-[-0.02em]">
          Nenhuma transação recorrente ainda.
        </h2>
        <p className="max-w-[560px] text-[14px] leading-[1.6] text-pretty text-gray-300">
          Cadastre despesas e ganhos que se repetem todo mês ou todo ano. O
          walletwise lança cada valor na data certa e mostra seus próximos
          pagamentos.
        </p>
      </div>

      <ul className="flex flex-wrap gap-2">
        {CHIPS.map((chip) => (
          <li
            key={chip.label}
            className="flex items-center gap-2 rounded-full border border-white/10 px-[13px] py-[7px] text-[12px] font-semibold text-gray-300"
          >
            <span
              aria-hidden
              className="size-1.5 rounded-full"
              style={{ background: chip.color }}
            />
            {chip.label}
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={onCreate}
        data-ripple
        className="btn-primary"
      >
        Criar primeira recorrência
      </button>
    </section>
  );
}
