/** Currency and date formatting, ported from the design handoff's helpers. */

export function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/**
 * "2026-08-22" -> "22/08/2026". Split rather than parsed: `new Date(iso)` reads
 * a bare date as UTC midnight, which renders as the previous day west of GMT.
 */
export function formatDate(iso: string) {
  const [year, month, day] = iso.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

/** "2026-08-22" -> "22/08", for the compact range label on the calendar button. */
export function formatDayMonth(iso: string) {
  const [, month, day] = iso.slice(0, 10).split("-");
  return `${day}/${month}`;
}

/** A signed BRL amount with a non-breaking space after the sign, as designed. */
export function formatSigned(value: number) {
  return `${value < 0 ? "-" : "+"} ${formatBRL(Math.abs(value))}`;
}

/** "2026-09" -> "Setembro de 2026". */
export function formatMonthLabel(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  const label = new Date(year, monthNumber - 1, 1).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/** Local-midnight ISO date. Avoids the UTC shift `toISOString()` would apply. */
export function toIsoDate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** "2026-09" for the month a Date falls in. */
export function toMonthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}
