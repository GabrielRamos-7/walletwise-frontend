"use client";

import { useState } from "react";
import { AccountFormModal } from "./account-form-modal";
import { ACCOUNT_HELP } from "./accounts-card";
import { formatBRL } from "@/lib/format";

/**
 * First access. The chart cards stay on screen as empty frames rather than
 * showing sample data: the user should see what the product will give them
 * without reading numbers that are not theirs. Every affordance points at the
 * one action available — creating the first account.
 */
const CHIPS = [
  { label: "Gastos gerais", color: "var(--ww-c1)" },
  { label: "Conta bancária", color: "var(--ww-c2)" },
  { label: "Cartão de crédito", color: "var(--ww-neg)" },
  { label: "Carteira em dinheiro", color: "var(--ww-c5)" },
];

function DisabledChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="card flex flex-col gap-3 p-5">
      <h2 className="font-geist text-[17px] font-semibold tracking-[-0.01em] text-gray-400">
        {title}
      </h2>
      <p className="text-[12px] text-ww-muted-2">
        Disponível depois da primeira conta
      </p>
      {children}
    </section>
  );
}

export function EmptyDashboard() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <main className="relative flex min-w-0 flex-col gap-[18px] px-10 pt-10 pb-16 max-[767px]:px-5 max-[767px]:pt-24 max-[767px]:pb-12">
            <div className="cb-noise pointer-events-none absolute inset-0" />
        <header className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-2">
            <span className="h-eyebrow !text-[12px]">Saldo total</span>
            <span className="font-geist tnum text-[44px] leading-none font-light tracking-[-0.03em] text-gray-500">
              {formatBRL(0)}
            </span>
            <span className="text-[13px] text-gray-400">
              Nenhuma conta conectada ainda
            </span>
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            data-ripple
            className="btn-primary"
          >
            Criar primeira conta
          </button>
        </header>

        <section className="card flex flex-col items-start gap-[22px] px-[34px] py-10">
          <span
            aria-hidden
            className="flex size-[46px] items-center justify-center rounded-[14px] border border-ww-border bg-ww-subtle text-ww-accent-ink"
          >
            <svg viewBox="0 0 24 24" className="size-[22px]">
              <rect
                x="2.5"
                y="5"
                width="19"
                height="14"
                rx="2.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M2.5 9.5h19M12 12v5M9.5 14.5h5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </span>

          <div className="flex flex-col gap-2.5">
            <h1 className="font-geist text-[26px] font-light tracking-[-0.02em]">
              Crie sua primeira conta
            </h1>
            <p className="max-w-[560px] text-[14px] leading-[1.65] font-light text-pretty text-gray-300">
              {ACCOUNT_HELP}
            </p>
          </div>

          <ul className="flex flex-wrap gap-2">
            {CHIPS.map((chip) => (
              <li
                key={chip.label}
                className="flex items-center gap-2 rounded-full border border-ww-border-soft bg-ww-subtle px-[13px] py-[7px] text-[12px] font-bold text-ww-text-2"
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
            onClick={() => setModalOpen(true)}
            data-ripple
            className="btn-primary"
          >
            Criar conta
          </button>
        </section>

        <div className="grid grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] gap-[18px] max-[1023px]:grid-cols-1">
          <DisabledChartCard title="Ganhos e Despesas">
            <div className="relative flex h-[190px] items-center justify-center rounded-xl border border-dashed border-ww-border">
              <div
                aria-hidden
                className="absolute inset-x-6 top-1/2 flex -translate-y-1/2 flex-col gap-9 opacity-35"
              >
                {[0, 1, 2].map((line) => (
                  <span key={line} className="h-px bg-ww-border-hover" />
                ))}
              </div>
              <p className="relative max-w-[280px] text-center text-[13px] font-semibold text-ww-muted-2">
                Seu fluxo mensal aparece aqui assim que houver transações.
              </p>
            </div>
          </DisabledChartCard>

          <DisabledChartCard title="Gastos por categoria">
            <div className="flex h-[190px] flex-col items-center justify-center gap-3">
              <svg
                viewBox="0 0 128 128"
                className="size-[128px] max-w-[128px] opacity-50"
                aria-hidden
              >
                <circle
                  cx="64"
                  cy="64"
                  r="52"
                  fill="none"
                  stroke="var(--ww-border-hover)"
                  strokeWidth="14"
                  strokeDasharray="14 10"
                />
              </svg>
              <p className="max-w-[240px] text-center text-[13px] font-semibold text-ww-muted-2">
                Categorias são criadas conforme você registra gastos.
              </p>
            </div>
          </DisabledChartCard>
        </div>
      </main>

      <aside
        id="recent"
        className="relative flex min-w-0 flex-col gap-3 border-l border-white/[0.06] bg-black/30 px-8 pt-10 pb-16 backdrop-blur-xl max-[1239px]:border-t max-[1239px]:border-l-0 max-[1239px]:px-10 max-[767px]:px-5">
        <h2 className="font-geist text-[16px] font-semibold">Transações</h2>

        <div className="flex flex-col items-center gap-2.5 rounded-xl border border-dashed border-ww-border px-5 py-9 text-center">
          <span aria-hidden className="text-ww-muted-2">
            <svg viewBox="0 0 24 24" className="size-[34px]">
              <path
                d="M4 8h13m0 0-3.5-3.5M17 8l-3.5 3.5M20 16H7m0 0 3.5-3.5M7 16l3.5 3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <p className="text-[13px] font-bold text-ww-text-2">
            Nada por aqui ainda
          </p>
          <p className="text-[12px] leading-[1.6] text-ww-muted-2">
            Depois de criar uma conta você pode importar um extrato ou lançar
            transações manualmente.
          </p>
        </div>
      </aside>

      {modalOpen && (
        <AccountFormModal firstAccount onClose={() => setModalOpen(false)} />
      )}
    </>
  );
}
