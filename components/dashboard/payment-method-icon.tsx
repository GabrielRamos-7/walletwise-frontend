import { paymentMethodLabels, type PaymentMethod } from "@/lib/labels";

/**
 * The 30px method tile from the design's transaction rows.
 *
 * The glyphs are the svgrepo assets in `public/` inlined rather than loaded as
 * `<img>`: the design tints each method (accent for Pix, `--ww-neg` for cards),
 * and only inline markup can inherit `currentColor`. Their `#000000` fills and
 * strokes are swapped for `currentColor` for the same reason; each keeps its own
 * viewBox, since the Pix mark is drawn on a 16-unit grid and the others on 24.
 * The tile background is that same colour washed over `--ww-subtle`, matching
 * the treatment on the month-summary boxes.
 */
type Glyph = {
  color: string;
  viewBox: string;
  path: React.ReactNode;
};

/**
 * Tile fill: the glyph's own colour washed over the neutral surface, the same
 * 12% mix the month-summary boxes use. Written as `color-mix` rather than eight
 * hardcoded fills so both themes derive from the palette on their own.
 */
function tile(color: string) {
  return {
    color,
    background: `color-mix(in oklab, ${color} 12%, var(--ww-subtle))`,
  };
}

const PIX: Glyph = {
  color: "var(--ww-accent-ink)",
  viewBox: "0 0 16 16",
  path: (
    <>
      <path
        fill="currentColor"
        d="M11.917 11.71a2.046 2.046 0 0 1-1.454-.602l-2.1-2.1a.4.4 0 0 0-.551 0l-2.108 2.108a2.044 2.044 0 0 1-1.454.602h-.414l2.66 2.66c.83.83 2.177.83 3.007 0l2.667-2.668h-.253zM4.25 4.282c.55 0 1.066.214 1.454.602l2.108 2.108a.39.39 0 0 0 .552 0l2.1-2.1a2.044 2.044 0 0 1 1.453-.602h.253L9.503 1.623a2.127 2.127 0 0 0-3.007 0l-2.66 2.66h.414z"
      />
      <path
        fill="currentColor"
        d="m14.377 6.496-1.612-1.612a.307.307 0 0 1-.114.023h-.733c-.379 0-.75.154-1.017.422l-2.1 2.1a1.005 1.005 0 0 1-1.425 0L5.268 5.32a1.448 1.448 0 0 0-1.018-.422h-.9a.306.306 0 0 1-.109-.021L1.623 6.496c-.83.83-.83 2.177 0 3.008l1.618 1.618a.305.305 0 0 1 .108-.022h.901c.38 0 .75-.153 1.018-.421L7.375 8.57a1.034 1.034 0 0 1 1.426 0l2.1 2.1c.267.268.638.421 1.017.421h.733c.04 0 .079.01.114.024l1.612-1.612c.83-.83.83-2.178 0-3.008z"
      />
    </>
  ),
};

const BARCODE: Glyph = {
  color: "var(--ww-text-2)",
  viewBox: "0 0 24 24",
  path: (
    <path
      fill="currentColor"
      d="M20,3H4A3,3,0,0,0,1,6V18a3,3,0,0,0,3,3H20a3,3,0,0,0,3-3V6A3,3,0,0,0,20,3Zm1,15a1,1,0,0,1-1,1H4a1,1,0,0,1-1-1V6A1,1,0,0,1,4,5H20a1,1,0,0,1,1,1ZM7,8v8a1,1,0,0,1-2,0V8A1,1,0,0,1,7,8Zm3,0v4a1,1,0,0,1-2,0V8a1,1,0,0,1,2,0Zm3,0v8a1,1,0,0,1-2,0V8a1,1,0,0,1,2,0Zm3,0v4a1,1,0,0,1-2,0V8a1,1,0,0,1,2,0Zm3,0v8a1,1,0,0,1-2,0V8a1,1,0,0,1,2,0Zm-9,7v1a1,1,0,0,1-2,0V15a1,1,0,0,1,2,0Zm6,0v1a1,1,0,0,1-2,0V15a1,1,0,0,1,2,0Z"
    />
  ),
};

const CARD: Glyph = {
  color: "var(--ww-neg)",
  viewBox: "0 0 24 24",
  path: (
    <path
      d="M3 9H21M7 15H9M6.2 19H17.8C18.9201 19 19.4802 19 19.908 18.782C20.2843 18.5903 20.5903 18.2843 20.782 17.908C21 17.4802 21 16.9201 21 15.8V8.2C21 7.0799 21 6.51984 20.782 6.09202C20.5903 5.71569 20.2843 5.40973 19.908 5.21799C19.4802 5 18.9201 5 17.8 5H6.2C5.0799 5 4.51984 5 4.09202 5.21799C3.71569 5.40973 3.40973 5.71569 3.21799 6.09202C3 6.51984 3 7.07989 3 8.2V15.8C3 16.9201 3 17.4802 3.21799 17.908C3.40973 18.2843 3.71569 18.5903 4.09202 18.782C4.51984 19 5.07989 19 6.2 19Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
};

/**
 * Debit shares the card mark — it is the same physical object, and the row's
 * `title` still names the exact method. Bank transfer has no asset of its own,
 * so it keeps a drawn arrow pair rather than borrowing the Pix brand mark for a
 * payment it is not.
 */
const TRANSFER: Glyph = {
  color: "var(--ww-accent-ink)",
  viewBox: "0 0 24 24",
  path: (
    <path
      d="M4 8h13m0 0-3.5-3.5M17 8l-3.5 3.5M20 16H7m0 0 3.5-3.5M7 16l3.5 3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
};

/**
 * A goal contribution reuses the transfer arrows — it is a move between the
 * user's own money — but in the accent ink rather than a spending colour, since
 * the money is being set aside rather than spent away.
 */
const GOAL_TRANSFER: Glyph = {
  color: "var(--ww-c1)",
  viewBox: "0 0 24 24",
  path: (
    <>
      <circle
        cx="12"
        cy="12"
        r="8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle
        cx="12"
        cy="12"
        r="3"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
    </>
  ),
};

const GLYPHS: Record<PaymentMethod, Glyph> = {
  PIX,
  BOLETO: BARCODE,
  CREDIT_CARD: CARD,
  DEBIT_CARD: CARD,
  BANK_TRANSFER: TRANSFER,
  GOAL_TRANSFER,
};

export function PaymentMethodIcon({ method }: { method: PaymentMethod }) {
  const glyph = GLYPHS[method];
  const label = paymentMethodLabels[method];

  return (
    <span
      title={label}
      aria-label={label}
      role="img"
      style={tile(glyph.color)}
      className="row-span-2 flex size-[30px] items-center justify-center rounded-[9px] border border-ww-border-soft"
    >
      <svg viewBox={glyph.viewBox} className="size-[15px]" aria-hidden>
        {glyph.path}
      </svg>
    </span>
  );
}
