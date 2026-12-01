"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChartColumn, Layers, Shield } from "lucide-react";

const TERMINAL = [
  "> verificando sessão...",
  "> criptografia ponta a ponta",
  "> nenhum dado é armazenado",
  "> status: ok 200 · 18ms",
];

const BAR_HEIGHTS = Array.from({ length: 14 }, (_, i) => 30 + ((i * 53) % 70));

const SCHEMA = [
  "M80 84C130 92 140 130 190 165",
  "M482 70C440 92 430 130 380 165",
  "M120 480C140 440 150 420 190 395",
  "M470 470C450 440 420 420 380 395",
];

function formatMetric(value: number) {
  return value.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** The balance counts up, holds, fades and starts over. */
function useMetric() {
  const [text, setText] = useState("0,00");
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let frame = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let alive = true;

    function cycle() {
      if (!alive) return;
      setVisible(true);
      const start = performance.now();

      const step = (now: number) => {
        if (!alive) return;
        const t = Math.min((now - start) / 2000, 1);
        setText(formatMetric(384920.5 * (1 - Math.pow(1 - t, 4))));
        if (t < 1) {
          frame = requestAnimationFrame(step);
          return;
        }
        timers.push(
          setTimeout(() => {
            setVisible(false);
            timers.push(setTimeout(cycle, 600));
          }, 3000),
        );
      };
      frame = requestAnimationFrame(step);
    }

    cycle();
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
    };
  }, []);

  return { text, visible };
}

/** Types the status lines one character at a time, line after line. */
function useTerminal() {
  const [text, setText] = useState("");

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;

    function type(line: number, chars: number) {
      if (!alive) return;
      const current = TERMINAL[line];
      setText(current.slice(0, chars));
      if (chars < current.length) {
        timer = setTimeout(() => type(line, chars + 1), 30 + Math.random() * 25);
        return;
      }
      timer = setTimeout(() => type((line + 1) % TERMINAL.length, 0), 1800);
    }

    type(0, 0);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, []);

  return text;
}

/**
 * The right-hand panel of the auth screens: floating orbs, the consolidated
 * balance card, two stat cards and the beams, all moving on their own and
 * drifting slightly against the pointer. It is always dark, in both themes.
 */
export function AuthVisual() {
  const metric = useMetric();
  const terminal = useTerminal();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const nx = event.clientX / window.innerWidth - 0.5;
      const ny = event.clientY / window.innerHeight - 0.5;
      rootRef.current
        ?.querySelectorAll<HTMLElement>("[data-depth]")
        .forEach((layer) => {
          const depth = Number(layer.dataset.depth);
          layer.style.transform = `translate(${-nx * depth}px, ${-ny * depth}px)`;
        });
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div
      ref={rootRef}
      data-theme="dark"
      className="relative hidden items-center justify-center overflow-hidden p-10 text-white lg:flex"
    >
      <div className="cb-bg cb-aurora" />
      <div className="cb-bg cb-beams" aria-hidden>
        {Array.from({ length: 12 }, (_, i) => (
          <i
            key={i}
            style={
              {
                left: `${6 + i * 8 + (i % 3) * 2}%`,
                "--d": `${6 + ((i * 7) % 6)}s`,
                "--dl": `-${((i * 3.7) % 10).toFixed(1)}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      <div className="cb-bg cb-noise" />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 100% 100%, rgba(0,0,0,.7), transparent 60%)",
        }}
      />

      <div
        className="relative aspect-square w-full max-w-[560px]"
        style={{
          perspective: 1200,
          animation: "animationIn 1.2s ease-out .4s both",
        }}
      >
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 560 560"
          fill="none"
          aria-hidden
        >
          <defs>
            <linearGradient id="hg1" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#06B6D4" stopOpacity=".9" />
              <stop offset="1" stopColor="#2DD4BF" stopOpacity=".9" />
            </linearGradient>
            <linearGradient id="hg2" x1="1" y1="0" x2="0" y2="1">
              <stop stopColor="#34D399" stopOpacity=".9" />
              <stop offset="1" stopColor="#67E8F9" stopOpacity=".9" />
            </linearGradient>
          </defs>
          {SCHEMA.map((d, i) => (
            <path
              key={d}
              className="schema-line"
              d={d}
              stroke={`url(#hg${i % 2 === 0 ? 1 : 2})`}
              strokeWidth="2"
              style={{ animation: `schema-draw 1.6s ${0.8 + i * 0.15}s ease-out forwards` }}
            />
          ))}
          {SCHEMA.map((d, i) => (
            <circle
              key={`pulse-${d}`}
              r="3.5"
              fill={["#67e8f9", "#6ee7b7", "#22d3ee", "#34d399"][i]}
            >
              <animateMotion
                dur={`${2.4 + i * 0.4}s`}
                begin={`${1.4 + i * 0.3}s`}
                repeatCount="indefinite"
                path={d}
              />
            </circle>
          ))}
        </svg>

        <div
          data-depth="34"
          className="absolute top-[5%] left-[3%] transition-transform duration-[900ms] ease-out"
        >
          <div className="orb-float relative flex h-24 w-24 items-center justify-center rounded-full border border-white/10 bg-gradient-to-br from-white/10 to-white/[0.02] backdrop-blur-xl">
            <div className="absolute inset-2.5 rounded-full border border-cyan-400/20" />
            <Layers size={30} className="text-cyan-300" aria-hidden />
          </div>
        </div>

        <div
          data-depth="26"
          className="absolute top-[2%] right-[4%] transition-transform duration-[900ms] ease-out"
        >
          <div className="orb-float-delay relative flex h-20 w-20 items-center justify-center rounded-full border border-white/10 bg-gradient-to-br from-white/10 to-white/[0.02] backdrop-blur-xl">
            <div className="absolute inset-2 rounded-full border border-emerald-400/20" />
            <Shield size={26} className="text-emerald-300" aria-hidden />
          </div>
        </div>

        <div
          data-depth="40"
          className="absolute bottom-[2%] left-[8%] transition-transform duration-[900ms] ease-out"
        >
          <div className="orb-float-delay-2 relative flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-gradient-to-br from-white/10 to-white/[0.02] backdrop-blur-xl">
            <ChartColumn size={22} className="text-teal-300" aria-hidden />
          </div>
        </div>

        <div
          data-depth="12"
          className="absolute inset-x-[9%] top-[24%] transition-transform duration-[900ms] ease-out"
        >
          <div className="relative rounded-3xl bg-gradient-to-b from-white/25 via-white/5 to-transparent p-[1px] shadow-[0_30px_80px_-20px_rgba(0,0,0,.9)]">
            <div className="relative overflow-hidden rounded-3xl border border-white/5 bg-[#0A0B0E]/85 p-6 backdrop-blur-xl">
              <div className="absolute -top-16 -right-10 h-48 w-48 rounded-full bg-cyan-500/15 blur-3xl" />
              <div className="absolute -bottom-16 -left-10 h-48 w-48 rounded-full bg-emerald-500/15 blur-3xl" />
              <div className="relative mb-5 flex items-center justify-between">
                <span className="text-[11px] tracking-[0.2em] text-gray-500 uppercase">
                  Saldo consolidado
                </span>
                <span className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-400">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  </span>
                  ao vivo
                </span>
              </div>
              <div className="relative mb-6 flex items-end gap-3">
                <div className="font-geist tnum text-[2.6rem] leading-none font-light tracking-tight">
                  <span className="mr-1 text-xl text-neutral-500">R$</span>
                  <span
                    className="cb-gradient-text"
                    style={{
                      opacity: metric.visible ? 1 : 0,
                      transition: "opacity .5s",
                    }}
                  >
                    {metric.text}
                  </span>
                </div>
                <span className="mb-1 flex items-center gap-1 rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[10px] font-bold text-emerald-400">
                  <ArrowUpRight size={11} aria-hidden />
                  12,5%
                </span>
              </div>
              <div className="relative mb-5 flex h-16 items-end gap-1.5">
                {BAR_HEIGHTS.map((height, i) => (
                  <div
                    key={i}
                    className={`animate-bar-loop flex-1 rounded-md bg-gradient-to-t ${
                      i === 9
                        ? "from-emerald-500 to-emerald-300"
                        : "from-cyan-600 to-emerald-400"
                    }`}
                    style={{ height: `${height}%`, animationDelay: `${i * 100}ms` }}
                  />
                ))}
              </div>
              <div className="relative space-y-2.5">
                {[72, 48].map((width, i) => (
                  <div key={width} className="h-2 overflow-hidden rounded-full bg-white/5">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${
                        i === 0
                          ? "from-cyan-500/70 to-teal-500/70"
                          : "from-teal-500/70 to-emerald-500/70"
                      }`}
                      style={{
                        width: `${width}%`,
                        transformOrigin: "left center",
                        animation: "bar-grow 1.2s 1s cubic-bezier(.22,1,.36,1) both",
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div
          data-depth="46"
          className="absolute bottom-[10%] left-[-2%] transition-transform duration-[900ms] ease-out"
        >
          <div
            className="w-40 rounded-2xl border border-white/10 bg-black/60 p-4 backdrop-blur-md"
            style={{ animation: "stat-float 2.8s ease-in-out infinite alternate" }}
          >
            <div className="mb-3 text-[10px] tracking-[0.2em] text-gray-500 uppercase">
              Metas
            </div>
            <div className="font-geist text-2xl font-light tracking-tight">8/10</div>
            <div className="text-xs text-emerald-400">no caminho</div>
          </div>
        </div>

        <div
          data-depth="52"
          className="absolute right-[-2%] bottom-[4%] transition-transform duration-[900ms] ease-out"
        >
          <div
            className="w-52 rounded-2xl border border-white/10 bg-black/60 p-4 backdrop-blur-md"
            style={{ animation: "stat-float 3s ease-in-out infinite alternate" }}
          >
            <div className="mb-2 text-[10px] tracking-[0.2em] text-gray-500 uppercase">
              Log
            </div>
            <div className="cb-cursor h-8 overflow-hidden font-mono text-[11px] leading-4 text-slate-400">
              {terminal}
            </div>
          </div>
        </div>
      </div>

      <div className="absolute right-10 bottom-24 left-10 flex items-end justify-between">
        <div>
          <p className="font-geist text-2xl font-light tracking-tight">
            Suas finanças, com luz própria.
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Tudo em um só lugar, claro como deveria ser.
          </p>
        </div>
      </div>
    </div>
  );
}
