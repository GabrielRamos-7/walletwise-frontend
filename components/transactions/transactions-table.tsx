"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PencilIcon, Trash2Icon } from "lucide-react";
import { TransactionFormModal } from "./transaction-form-modal";
import { ConfirmDeleteDialog } from "./confirm-delete-dialog";
import { TipoBadge } from "./tipo-badge";
import { toast } from "@/components/ui/toast";
import type { AccountSummary, TransactionRow } from "@/lib/api/transactions";
import { categoryLabels, paymentMethodLabels } from "@/lib/labels";
import { formatBRL, formatDate } from "@/lib/format";

const ALL = "__all__";

type SortColumn = "name" | "date" | "amount";
type Sort = { column: SortColumn; direction: "asc" | "desc" } | null;

/** Grid template is shared by the header and every row so the columns line up.
 *  Columns: Descrição, Categoria, Tipo, Método, Data, Valor, ações.
 *  1150px drops Método; 767px collapses to a two-column stack. */
const GRID =
  "grid gap-4 [grid-template-columns:minmax(0,2.4fr)_minmax(110px,1fr)_minmax(104px,0.7fr)_minmax(140px,1fr)_minmax(92px,0.9fr)_minmax(112px,0.8fr)_84px] max-[1150px]:[grid-template-columns:minmax(0,2.4fr)_minmax(110px,1fr)_minmax(104px,0.7fr)_minmax(92px,0.9fr)_minmax(112px,0.8fr)_84px] max-[767px]:[grid-template-columns:1fr_auto] max-[767px]:gap-x-4 max-[767px]:gap-y-1";

/** `amount` is always positive; `type` is what gives it a direction. */
function signedAmount(row: TransactionRow) {
  const value = Number(row.amount);
  return row.type === "DEPOSIT" ? value : -value;
}

/**
 * Three-state cycle. Valor and Data run none → desc → asc → none; Descrição
 * runs none → asc → desc → none, and its glyphs are inverted to match — both
 * quirks are carried over from the design deliberately.
 */
function cycle(current: Sort, column: SortColumn): Sort {
  const first = column === "name" ? "asc" : "desc";
  const second = column === "name" ? "desc" : "asc";

  if (current?.column !== column) return { column, direction: first };
  if (current.direction === first) return { column, direction: second };
  return null;
}

function SortButton({
  column,
  label,
  sort,
  onToggle,
  alignEnd,
}: {
  column: SortColumn;
  label: string;
  sort: Sort;
  onToggle: (column: SortColumn) => void;
  alignEnd?: boolean;
}) {
  const active = sort?.column === column;
  const direction = active ? sort.direction : null;

  const glyph = !direction
    ? "↕"
    : column === "name"
      ? direction === "asc"
        ? "↓"
        : "↑"
      : direction === "desc"
        ? "↓"
        : "↑";

  const aria = !direction
    ? { name: "Ordenar por descrição", date: "Ordenar por data", amount: "Ordenar por valor" }[column]
    : column === "name"
      ? direction === "asc"
        ? "Ordenado de A a Z"
        : "Ordenado de Z a A"
      : column === "date"
        ? direction === "desc"
          ? "Da mais recente para a mais antiga"
          : "Da mais antiga para a mais recente"
        : direction === "desc"
          ? "Ordenado do maior para o menor"
          : "Ordenado do menor para o maior";

  return (
    <div
      className={`flex items-center gap-[7px] ${alignEnd ? "justify-end" : ""}`}
    >
      <button
        type="button"
        aria-label={aria}
        title={aria}
        onClick={() => onToggle(column)}
        className={`flex size-[22px] cursor-pointer items-center justify-center rounded-[7px] border p-0 text-[11px] leading-none transition-colors duration-150 ${
          active
            ? "border-ww-accent bg-ww-accent text-ww-on-accent"
            : "border-ww-border bg-transparent text-ww-muted"
        }`}
      >
        {glyph}
      </button>
      <span className={active ? "text-ww-text" : "text-ww-muted"}>{label}</span>
    </div>
  );
}

export function TransactionsTable({
  rows,
  accounts,
}: {
  rows: TransactionRow[];
  accounts: AccountSummary[];
}) {
  const router = useRouter();
  const [category, setCategory] = useState(ALL);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>(null);
  const [editing, setEditing] = useState<TransactionRow | null>(null);
  const [confirming, setConfirming] = useState<TransactionRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function remove(row: TransactionRow) {
    setDeleting(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/transactions/${row.id}`,
        { method: "DELETE", credentials: "include" },
      );
      if (!response.ok) throw new Error(String(response.status));

      toast.add({
        type: "success",
        title: "Transação excluída",
        description: row.name,
      });
      router.refresh();
    } catch {
      toast.add({
        type: "error",
        title: "Não foi possível excluir",
        description: "Tente novamente.",
      });
    } finally {
      setDeleting(false);
      setConfirming(null);
    }
  }

  // Chips reflect what the current window actually contains, so a chip never
  // returns zero rows.
  const chips = useMemo(() => {
    const present = new Set(rows.map((row) => row.category));
    return [
      { value: ALL, label: "Todas" },
      ...[...present].map((value) => ({ value, label: categoryLabels[value] })),
    ];
  }, [rows]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();

    const filtered = rows.filter((row) => {
      if (category !== ALL && row.category !== category) return false;
      if (!needle) return true;
      return (
        row.name.toLowerCase().includes(needle) ||
        categoryLabels[row.category].toLowerCase().includes(needle)
      );
    });

    if (!sort) return filtered;

    const factor = sort.direction === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      if (sort.column === "amount") {
        return factor * (signedAmount(a) - signedAmount(b));
      }
      if (sort.column === "date") return factor * a.date.localeCompare(b.date);
      return (
        factor * a.name.localeCompare(b.name, "pt-BR", { sensitivity: "base" })
      );
    });
  }, [rows, category, query, sort]);

  const toggleSort = (column: SortColumn) =>
    setSort((current) => cycle(current, column));

  return (
    <div className="flex flex-col gap-[18px]">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div className="flex flex-wrap gap-2">
          {chips.map((chip) => {
            const active = chip.value === category;
            return (
              <button
                key={chip.value}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(chip.value)}
                className={`cursor-pointer rounded-full border px-[15px] py-[9px] text-[13px] font-bold ${
                  active
                    ? "border-ww-accent bg-ww-accent text-ww-on-accent"
                    : "border-ww-border bg-transparent text-ww-muted"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
        <div className="flex w-[260px] flex-col gap-1.5">
          <label
            htmlFor="tx-search"
            className="text-[12px] font-semibold text-ww-text-2"
          >
            Buscar
          </label>
          <input
            id="tx-search"
            type="search"
            placeholder="Descrição ou categoria"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full rounded-[12px] border border-ww-border bg-ww-card px-[14px] py-[11px] text-[14px] text-ww-text focus:border-ww-accent focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-hidden overflow-x-auto rounded-[12px] border border-ww-border bg-ww-card max-[767px]:overflow-x-visible">
        <div
          className={`${GRID} border-b border-ww-border-soft px-6 py-[15px] text-[11px] font-bold tracking-[0.1em] text-ww-muted uppercase max-[767px]:hidden`}
        >
          <SortButton
            column="name"
            label="Descrição"
            sort={sort}
            onToggle={toggleSort}
          />
          <div>Categoria</div>
          <div className="max-[767px]:hidden">Tipo</div>
          <div className="max-[1150px]:hidden">Método</div>
          <SortButton
            column="date"
            label="Data"
            sort={sort}
            onToggle={toggleSort}
          />
          <SortButton
            column="amount"
            label="Valor"
            sort={sort}
            onToggle={toggleSort}
            alignEnd
          />
          <div>
            <span className="sr-only">Ações</span>
          </div>
        </div>

        {visible.map((row) => {
          const amount = signedAmount(row);
          return (
            <div
              key={row.id}
              className={`${GRID} items-center border-b border-ww-row-border px-6 py-[17px] hover:bg-ww-row-hover max-[767px]:px-[18px] max-[767px]:py-[15px]`}
            >
              <div className="truncate text-[14px] font-semibold text-ww-text max-[767px]:whitespace-normal">
                {row.name}
              </div>
              <div className="text-[13px] whitespace-nowrap text-ww-muted">
                {categoryLabels[row.category]}
              </div>
              <div className="max-[767px]:hidden">
                <TipoBadge type={row.type} />
              </div>
              <div className="text-[13px] whitespace-nowrap text-ww-muted-2 max-[1150px]:hidden">
                {paymentMethodLabels[row.paymentMethod]}
              </div>
              <div className="text-[13px] whitespace-nowrap text-ww-muted-2 tabular-nums max-[767px]:hidden">
                {formatDate(row.date)}
              </div>
              <div
                className={`text-right text-[14px] font-bold whitespace-nowrap tabular-nums max-[767px]:col-start-2 max-[767px]:row-start-1 ${
                  amount > 0 ? "text-ww-text" : "text-ww-muted-2"
                }`}
              >
                {amount < 0 ? "-" : "+"} {formatBRL(Math.abs(amount))}
              </div>

              <div className="flex items-center justify-end gap-1.5 max-[767px]:col-start-2 max-[767px]:row-start-2">
                <button
                  type="button"
                  aria-label={`Editar ${row.name}`}
                  title="Editar"
                  onClick={() => setEditing(row)}
                  className="flex size-[26px] cursor-pointer items-center justify-center rounded-lg text-ww-muted hover:bg-ww-subtle hover:text-ww-text"
                >
                  <PencilIcon className="size-[14px]" aria-hidden />
                </button>

                <button
                  type="button"
                  aria-label={`Excluir ${row.name}`}
                  title="Excluir"
                  onClick={() => setConfirming(row)}
                  className="flex size-[26px] cursor-pointer items-center justify-center rounded-lg text-ww-muted hover:bg-ww-subtle hover:text-ww-neg"
                >
                  <Trash2Icon className="size-[14px]" aria-hidden />
                </button>
              </div>
            </div>
          );
        })}

        {visible.length === 0 && (
          <div className="flex flex-col items-center gap-2.5 px-6 py-16 text-center">
            <div className="text-[16px] font-bold">
              Nenhuma transação encontrada
            </div>
            <div className="max-w-[340px] text-[14px] text-ww-muted">
              Ajuste a busca ou selecione outra categoria para ver seus
              lançamentos.
            </div>
            <button
              type="button"
              onClick={() => {
                setCategory(ALL);
                setQuery("");
              }}
              className="mt-1.5 cursor-pointer rounded-[12px] border border-ww-border bg-ww-card px-[18px] py-[11px] text-[14px] font-bold text-ww-text hover:border-ww-border-hover"
            >
              Limpar filtros
            </button>
          </div>
        )}

        {visible.length > 0 && (
          <div className="flex items-center justify-between gap-4 px-6 py-[15px] text-[13px] text-ww-muted-2">
            <div>
              {visible.length === 1
                ? "1 transação"
                : `${visible.length} transações`}
            </div>
            {/* Inert in the design too — kept for layout fidelity. */}
            <span className="font-bold text-ww-link">Ver meses anteriores</span>
          </div>
        )}
      </div>

      {editing && (
        // Keyed by id so switching rows remounts the form with fresh defaults
        // instead of keeping the previous row's state.
        <TransactionFormModal
          key={editing.id}
          accounts={accounts}
          transaction={editing}
          onClose={() => setEditing(null)}
        />
      )}

      {confirming && (
        <ConfirmDeleteDialog
          name={confirming.name}
          pending={deleting}
          onConfirm={() => remove(confirming)}
          onCancel={() => setConfirming(null)}
        />
      )}
    </div>
  );
}
