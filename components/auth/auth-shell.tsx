import type { ReactNode } from "react";
import { AuthVisual } from "@/components/auth/auth-visual";
import { FlowBackground } from "@/components/auth/flow-background";
import { InfinityMark } from "@/components/infinity-mark";
import { ThemeToggle } from "@/components/theme-toggle";

/**
 * Split layout shared by the auth screens: the form column on the left (logo
 * plus an optional element on its right, like the reset progress bars) and the
 * animated showcase on the right. Behind both runs the WebGL flow field.
 */
export function AuthShell({
  aside,
  children,
}: {
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="ww-auth relative z-10 grid min-h-screen grid-cols-1 font-body lg:grid-cols-[minmax(560px,46%)_1fr]">
      <FlowBackground />

      {/* Left: form */}
      <div className="ww-left relative flex flex-col items-center justify-center overflow-hidden bg-black/60 px-6 py-16 backdrop-blur-2xl sm:px-12 lg:border-r lg:border-white/[0.06] lg:px-[90px]">
        <div className="cb-bg cb-dots opacity-60" />
        <div className="cb-bg cb-noise" />

        <div
          className="absolute top-6 right-6 z-20 flex items-center gap-3"
          style={{ animation: "animationIn .8s ease-out .2s both" }}
        >
          <span className="h-eyebrow hidden !text-[10px] sm:inline">Tema</span>
          <ThemeToggle />
        </div>
        <div className="absolute inset-y-0 right-0 hidden w-px bg-gradient-to-b from-transparent via-cyan-400/40 to-transparent lg:block" />

        <div className="relative flex w-full max-w-[420px] flex-col gap-[36px]">
          {/* Logo lockup */}
          <div
            className="flex items-center justify-between gap-3"
            style={{ animation: "animationIn .8s ease-out .1s both" }}
          >
            <span className="font-geist group inline-flex items-center gap-2.5 text-[27px] tracking-[-0.02em]">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-cyan-400/20 to-emerald-400/20 transition-transform duration-500 group-hover:rotate-[20deg]">
                <InfinityMark />
              </span>
              <span>
                <span className="font-semibold text-white">wallet</span>
                <span className="font-light text-gray-500">wise</span>
              </span>
            </span>
            {aside}
          </div>

          <div className="view">{children}</div>
        </div>
      </div>

      <AuthVisual />
    </div>
  );
}

/** Heading + body copy block used at the top of each auth step. */
export function AuthHeading({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  // The last word (or the part after a hyphen) takes the shimmering gradient.
  const space = title.lastIndexOf(" ");
  const cut = space >= 0 ? space + 1 : title.indexOf("-") + 1;
  const head = cut > 0 ? title.slice(0, cut) : "";
  const tail = cut > 0 ? title.slice(cut) : title;

  return (
    <div className="flex flex-col gap-[20px]">
      <h1 className="font-geist text-[44px] leading-[1.05] font-light tracking-tight">
        {head}
        <span className="cb-gradient-text">{tail}</span>
      </h1>
      <p className="text-[16px] leading-[1.62] font-light text-pretty text-gray-400">
        {children}
      </p>
    </div>
  );
}

export const authInputClass = "f-input";

export const authPrimaryButtonClass = "shiny-cta full focus:outline-none";

export const authLinkClass = "link";
