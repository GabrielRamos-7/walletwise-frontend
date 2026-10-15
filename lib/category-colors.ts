import { TRANSACTION_CATEGORIES, type TransactionCategory } from "./labels";

/** How many `--chart-N` slots globals.css actually defines. */
const RAMP_SIZE = 9;

/**
 * One series colour per category, so an arc and its list row always agree -
 * and so every chart in the app paints a category the same colour.
 *
 * The wrap matters: a category whose index runs past the ramp would otherwise
 * resolve to an undefined `var(--chart-N)`, which paints the arc black rather
 * than failing loudly. Adding a tenth category should repeat a colour, not
 * produce a black slice.
 */
export const CATEGORY_COLORS = Object.fromEntries(
  TRANSACTION_CATEGORIES.map((category, index) => [
    category,
    `var(--chart-${(index % RAMP_SIZE) + 1})`,
  ]),
) as Record<TransactionCategory, string>;
