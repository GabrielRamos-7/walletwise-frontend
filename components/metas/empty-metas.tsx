"use client";

/**
 * First access. The list and the filter row are replaced outright rather than
 * shown empty — there is exactly one useful action here, so everything points
 * at it.
 */
const CHIPS = [
  { label: "Reserva de emergência", color: "var(--ww-c1)" },
  { label: "Viagem", color: "var(--ww-c5)" },
  { label: "Entrada de imóvel", color: "var(--ww-c6)" },
  { label: "Troca do carro", color: "var(--ww-c4)" },
];

export function EmptyMetas({ onCreate }: { onCreate: () => void }) {
  return (
    <section className="card flex flex-col items-start gap-[22px] px-10 py-12 max-[767px]:px-6 max-[767px]:py-9">
      <span
        aria-hidden
        className="cb-acc flex size-[46px] items-center justify-center rounded-[14px] border border-white/10 bg-white/[0.04]"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-[22px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden
        >
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3.4" />
        </svg>
      </span>

      <div className="flex flex-col gap-2.5">
        <h2 className="font-geist text-[26px] font-light tracking-tight">
          Comece dando um destino ao seu dinheiro.
        </h2>
        <p className="max-w-[560px] text-[14px] leading-[1.6] font-light text-pretty text-gray-300">
          Defina quanto quer juntar e até quando. O walletwise calcula o valor
          mensal necessário e acompanha cada contribuição para mostrar se você
          está no ritmo.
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
        Criar primeira meta
      </button>
    </section>
  );
}
