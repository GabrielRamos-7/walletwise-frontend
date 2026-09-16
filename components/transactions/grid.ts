/** Grid template is shared by the header, every row and the loading skeleton so
 *  the columns line up. Columns: Descrição, Categoria, Tipo, Método, Data,
 *  Valor, ações. 1150px drops Método; 767px collapses to a two-column stack.
 *
 *  It lives in its own module rather than in `transactions-table.tsx` because
 *  that file is a client component: a server component importing a value from it
 *  would get a client reference back instead of the string. */
export const TRANSACTIONS_GRID =
  "grid gap-4 [grid-template-columns:minmax(0,2.4fr)_minmax(110px,1fr)_minmax(104px,0.7fr)_minmax(140px,1fr)_minmax(92px,0.9fr)_minmax(112px,0.8fr)_84px] max-[1150px]:[grid-template-columns:minmax(0,2.4fr)_minmax(110px,1fr)_minmax(104px,0.7fr)_minmax(92px,0.9fr)_minmax(112px,0.8fr)_84px] max-[767px]:[grid-template-columns:1fr_auto] max-[767px]:gap-x-4 max-[767px]:gap-y-1";
