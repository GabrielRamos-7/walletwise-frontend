import type { ReactNode } from "react";

/**
 * Split layout shared by the auth screens: form column on the left (wordmark
 * plus an optional element on its right, like the reset progress bars) and
 * the image panel on the right.
 */
export function AuthShell({
  aside,
  children,
}: {
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="font-mulish grid min-h-screen grid-cols-1 bg-ww-bg lg:grid-cols-[minmax(560px,46%)_1fr]">
      {/* Left: form */}
      <div className="flex flex-col items-center justify-center px-6 py-16 sm:px-12 lg:px-[100px] lg:py-0">
        <div className="flex w-full max-w-[420px] flex-col gap-[40px]">
          {/* Logo lockup */}
          <div className="flex items-center justify-between gap-3">
            <span className="text-[27px] tracking-[-0.02em]">
              <span className="font-bold text-ww-text">wallet</span>
              <span className="font-normal text-ww-muted">wise</span>
            </span>
            {aside}
          </div>

          {children}
        </div>
      </div>

      {/* Right: image panel placeholder */}
      <div className="hidden items-end bg-ww-panel p-[48px] lg:flex">
        <span className="text-[12px] font-bold uppercase tracking-[0.14em] text-ww-muted-2">
          Imagem
        </span>
      </div>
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
  return (
    <div className="flex flex-col gap-[22px]">
      <h1 className="text-[44px] font-extrabold leading-[1.05] tracking-[-0.03em] text-ww-text">
        {title}
      </h1>
      <p className="text-pretty text-[16px] leading-[1.62] text-ww-muted">
        {children}
      </p>
    </div>
  );
}

export const authInputClass =
  "w-full rounded-[12px] border border-ww-border bg-ww-surface px-[18px] py-[16px] text-[15px] text-ww-text placeholder:text-ww-placeholder focus:border-ww-accent focus:outline-none aria-invalid:border-red-400";

export const authPrimaryButtonClass =
  "block w-full rounded-[12px] bg-ww-accent p-[17px] text-center text-[15px] font-bold text-ww-on-accent hover:bg-ww-accent-hover disabled:pointer-events-none disabled:opacity-45";

export const authLinkClass =
  "font-bold text-ww-accent hover:text-ww-accent-hover";
