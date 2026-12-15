"use client";

import { useState } from "react";
import { Check, Minus, ShieldCheck, Sparkles } from "lucide-react";
import { authClient } from "@/lib/auth-client";

type Feature = { label: string; included: boolean };

type Plan = {
  id: "free" | "pro";
  name: string;
  tagline: string;
  price: number;
  features: Feature[];
};

const FREE: Plan = {
  id: "free",
  name: "Gratuito",
  tagline: "O essencial para começar a organizar suas finanças.",
  price: 0,
  features: [
    { label: "Até 2 contas bancárias", included: true },
    { label: "Dashboard e transações", included: true },
    { label: "Até 3 metas ativas", included: true },
    { label: "Calendário financeiro", included: true },
    { label: "10 mensagens por mês com walletwise AI", included: true },
    { label: "Transações recorrentes", included: false },
    { label: "Exportação de relatórios", included: false },
  ],
};

const PRO: Plan = {
  id: "pro",
  name: "Pro",
  tagline: "Controle completo, com a IA trabalhando a seu favor.",
  price: 20,
  features: [
    { label: "Contas bancárias ilimitadas", included: true },
    { label: "Metas ilimitadas", included: true },
    { label: "Transações recorrentes", included: true },
    { label: "walletwise AI ilimitado", included: true },
    { label: "Relatórios e exportação em CSV", included: true },
    { label: "Categorias personalizadas", included: true },
    { label: "Suporte prioritário", included: true },
  ],
};

function Price({ value }: { value: number }) {
  return (
    <div className="flex items-end gap-1.5">
      <span className="mb-[9px] font-geist text-[18px] font-light text-gray-400">
        R$
      </span>
      <span className="font-geist tnum text-[60px] leading-none font-light tracking-[-0.04em]">
        {value}
      </span>
      <span className="mb-[9px] text-[14px] text-gray-500">/mês</span>
    </div>
  );
}

function FeatureList({ features, pro }: { features: Feature[]; pro?: boolean }) {
  return (
    <ul className="flex flex-col gap-3">
      {features.map(({ label, included }) => (
        <li
          key={label}
          className={`flex items-start gap-3 text-[14px] ${
            included ? "text-gray-300" : "text-gray-600"
          }`}
        >
          <span
            aria-hidden
            className={`mt-px grid size-5 shrink-0 place-items-center rounded-full ${
              included
                ? pro
                  ? "bg-[color-mix(in_oklab,var(--acc)_18%,transparent)] text-ww-accent-ink"
                  : "bg-ww-subtle text-gray-300"
                : "bg-transparent text-gray-600"
            }`}
          >
            {included ? (
              <Check size={12} strokeWidth={3} />
            ) : (
              <Minus size={12} strokeWidth={2.5} />
            )}
          </span>
          <span className={included ? undefined : "line-through decoration-ww-border-hover"}>
            {label}
          </span>
          <span className="sr-only">{included ? "incluído" : "não incluído"}</span>
        </li>
      ))}
    </ul>
  );
}

function FreeCard() {
  return (
    <article className="card flex h-full flex-col gap-7 p-8 max-[767px]:p-6">
      <header className="flex flex-col gap-3">
        <span className="h-eyebrow">Plano atual</span>
        <h2 className="font-geist text-[26px] font-light tracking-tight">
          {FREE.name}
        </h2>
        <p className="text-[14px] leading-relaxed text-gray-400">{FREE.tagline}</p>
      </header>

      <Price value={FREE.price} />

      <div className="h-px bg-ww-border-soft" />

      <FeatureList features={FREE.features} />

      <button
        type="button"
        disabled
        className="btn-ghost mt-auto w-full cursor-default opacity-70"
      >
        Você está neste plano
      </button>
    </article>
  );
}

function ProCard() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Creates the Stripe Checkout session through the Better Auth stripe plugin;
  // on success the client redirects the browser to Stripe's hosted page.
  async function handleUpgrade() {
    setLoading(true);
    setError(null);
    const { error } = await authClient.subscription.upgrade({
      plan: PRO.id,
      successUrl: `${window.location.origin}/subscriptions`,
      cancelUrl: `${window.location.origin}/subscriptions`,
    });
    if (error) {
      setError(error.message ?? "Não foi possível iniciar o pagamento.");
      setLoading(false);
    }
  }

  // The glow sits outside .card: `.card > *` forces children to position:
  // relative, so it could not be absolutely placed from inside.
  return (
    <div className="relative h-full">
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-6 rounded-[32px] opacity-60 blur-3xl"
        style={{
          background:
            "radial-gradient(60% 50% at 50% 0%, color-mix(in oklab, var(--acc) 30%, transparent), transparent 70%)",
        }}
      />

      <article
        className="card flex h-full flex-col gap-7 p-8 max-[767px]:p-6"
        style={{
          borderColor: "color-mix(in oklab, var(--acc) 45%, transparent)",
          boxShadow:
            "0 0 0 1px color-mix(in oklab, var(--acc) 12%, transparent), 0 24px 60px -30px color-mix(in oklab, var(--acc) 55%, transparent)",
        }}
      >
        <header className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <span className="h-eyebrow !text-ww-accent-ink">Recomendado</span>
            <span className="flex items-center gap-1.5 rounded-full border border-[color-mix(in_oklab,var(--acc)_40%,transparent)] bg-[color-mix(in_oklab,var(--acc)_10%,transparent)] px-2.5 py-1 font-geist text-[11px] font-semibold text-ww-accent-ink">
              <Sparkles size={12} aria-hidden />
              IA ilimitada
            </span>
          </div>
          <h2 className="font-geist text-[26px] font-light tracking-tight">
            walletwise <span className="cb-gradient-text font-semibold">{PRO.name}</span>
          </h2>
          <p className="text-[14px] leading-relaxed text-gray-400">{PRO.tagline}</p>
        </header>

        <div className="flex flex-col gap-1.5">
          <Price value={PRO.price} />
          <span className="text-[12px] text-gray-500">
            Cobrado mensalmente. Cancele quando quiser.
          </span>
        </div>

        <div className="h-px bg-ww-border-soft" />

        <FeatureList features={PRO.features} pro />

        <div className="mt-auto flex flex-col gap-2">
          <button
            type="button"
            data-ripple
            onClick={handleUpgrade}
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? "Redirecionando..." : "Assinar o Pro"}
          </button>
          {error && (
            <p role="alert" className="text-center text-[13px] text-red-400">
              {error}
            </p>
          )}
        </div>
      </article>
    </div>
  );
}

/** Plan comparison. The Pro button starts a Stripe Checkout subscription. */
export function AssinaturaScreen() {
  return (
    <main className="relative flex min-w-0 flex-col gap-10 px-12 pt-10 pb-16 max-[767px]:px-5 max-[767px]:pt-24 max-[767px]:pb-12">
      <div className="cb-noise pointer-events-none absolute inset-0" />

      <div className="flex flex-col gap-3">
        <h1 className="font-geist text-[38px] leading-none font-light tracking-tight">
          Escolha seu <span className="cb-gradient-text">plano</span>
        </h1>
        <p className="max-w-[520px] text-[15px] leading-relaxed text-gray-400">
          Comece de graça e faça o upgrade quando precisar de mais. Sem
          fidelidade, sem letras miúdas.
        </p>
      </div>

      <div className="grid w-full max-w-[920px] grid-cols-2 items-stretch gap-6 max-[900px]:grid-cols-1">
        <FreeCard />
        <ProCard />
      </div>

      <p className="flex items-center gap-2 text-[13px] text-gray-500">
        <ShieldCheck size={15} aria-hidden className="text-ww-accent-ink" />
        Pagamento seguro processado pela Stripe. Seus dados de cartão nunca
        passam pelos nossos servidores.
      </p>
    </main>
  );
}
