"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PencilIcon, RepeatIcon, SearchIcon, Trash2Icon } from "lucide-react";
import { TransactionFormModal } from "./transaction-form-modal";
import { ConfirmDeleteDialog } from "./confirm-delete-dialog";
import { TipoBadge } from "./tipo-badge";
import { TRANSACTIONS_GRID } from "./grid";
import { toast } from "@/components/ui/toast";
import type { AccountSummary, TransactionRow } from "@/lib/api/transactions";
import { categoryLabels, paymentMethodLabels } from "@/lib/labels";
import { formatBRL, formatDate } from "@/lib/format";

const ALL = "__all__";

type SortColumn = "name" | "date" | "amount";
type Sort = { column: SortColumn; direction: "asc" | "desc" } | null;

const GRID = TRANSACTIONS_GRID;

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
        className={`flex size-[22px] items-center justify-center rounded-[7px] border text-[11px] leading-none transition-all duration-300 ${
          active
            ? "border-transparent bg-gradient-to-br from-cyan-400 to-emerald-400 text-[#00110d] shadow-[0_0_14px_-2px_var(--acc)]"
            : "border-white/10 text-gray-500 hover:border-white/30 hover:text-white"
        }`}
      >
        {glyph}
      </button>
      <span className={active ? "text-white" : "text-gray-500"}>{label}</span>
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
                className={`rounded-full border px-[15px] py-[9px] text-[13px] font-bold transition-all duration-300 ${
                  active
                    ? "border-transparent bg-gradient-to-r from-cyan-400 to-emerald-400 text-[#00110d] shadow-[0_0_18px_-4px_var(--acc)]"
                    : "border-white/10 text-gray-400 hover:border-white/30 hover:text-white"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
        <div className="flex w-[260px] flex-col gap-1.5 max-[767px]:w-full">
          <label
            htmlFor="tx-search"
            className="text-[12px] font-semibold text-gray-300"
          >
            Buscar
          </label>
          <div className="group relative">
            <SearchIcon
              size={15}
              aria-hidden
              className="absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-500 transition-colors group-focus-within:text-[var(--acc)]"
            />
            <input
              id="tx-search"
              type="search"
              autoComplete="off"
              placeholder="Descrição ou categoria"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="f-input !py-[11px] !pl-10"
            />
          </div>
        </div>
      </div>

      <div className="card overflow-hidden max-[767px]:overflow-visible">
        <div
          className={`${GRID} items-center border-b border-white/[0.06] px-6 py-[15px] text-[11px] font-bold tracking-[0.1em] uppercase max-[767px]:hidden`}
        >
          <SortButton
            column="name"
            label="Descrição"
            sort={sort}
            onToggle={toggleSort}
          />
          <div className="text-gray-500">Categoria</div>
          <div className="text-gray-500 max-[767px]:hidden">Tipo</div>
          <div className="text-gray-500 max-[1150px]:hidden">Método</div>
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

        {visible.map((row, index) => {
          const amount = signedAmount(row);
          return (
            <div
              key={row.id}
              className={`${GRID} items-center border-b border-white/[0.05] px-6 py-[17px] transition-colors hover:bg-white/[0.035] max-[767px]:px-[18px] max-[767px]:py-4`}
              style={
                index < 16
                  ? { animation: `rowIn .5s cubic-bezier(.16,1,.3,1) ${index * 0.03}s both` }
                  : undefined
              }
            >
              <div className="flex min-w-0 items-center gap-1.5 text-[14px] font-semibold">
                <span className="truncate max-[767px]:whitespace-normal">
                  {row.name}
                </span>
                {row.recurrentTransactionId && (
                  <RepeatIcon
                    aria-label="Transação recorrente"
                    className="size-3.5 shrink-0 text-gray-500"
                  >
                    <title>Transação recorrente</title>
                  </RepeatIcon>
                )}
              </div>
              <div className="text-[13px] whitespace-nowrap text-gray-400 max-[767px]:hidden">
                {categoryLabels[row.category]}
              </div>
              <div className="max-[767px]:hidden">
                <TipoBadge type={row.type} />
              </div>
              <div className="truncate text-[13px] text-gray-500 max-[1150px]:hidden max-[767px]:hidden">
                {paymentMethodLabels[row.paymentMethod]}
              </div>
              <div className="tnum text-[13px] whitespace-nowrap text-gray-500 max-[767px]:hidden">
                {formatDate(row.date)}
              </div>
              <div
                className={`font-geist tnum text-right text-[14px] font-semibold whitespace-nowrap max-[767px]:col-start-2 max-[767px]:row-start-1 ${
                  amount > 0 ? "text-emerald-300" : "text-gray-300"
                }`}
              >
                {amount < 0 ? "−" : "+"} {formatBRL(Math.abs(amount))}
              </div>

              <div className="flex items-center justify-end gap-1.5 max-[767px]:col-start-2 max-[767px]:row-start-2">
                <button
                  type="button"
                  aria-label={`Editar ${row.name}`}
                  title="Editar"
                  onClick={() => setEditing(row)}
                  className="icon-btn"
                >
                  <PencilIcon className="size-[14px]" aria-hidden />
                </button>

                <button
                  type="button"
                  aria-label={`Excluir ${row.name}`}
                  title="Excluir"
                  onClick={() => setConfirming(row)}
                  className="icon-btn danger"
                >
                  <Trash2Icon className="size-[14px]" aria-hidden />
                </button>
              </div>
              <div className="col-start-1 row-start-2 hidden text-[12px] text-gray-500 max-[767px]:block">
                {categoryLabels[row.category]} · {formatDate(row.date)}
              </div>
            </div>
          );
        })}

        {visible.length === 0 && (
          <div className="flex flex-col items-center gap-2.5 px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-gray-500">
              <SearchIcon size={20} aria-hidden />
            </span>
            <div className="font-geist text-[17px] font-semibold">
              Nenhuma transação encontrada
            </div>
            <div className="max-w-[340px] text-[14px] text-gray-400">
              Ajuste a busca ou selecione outra categoria para ver seus
              lançamentos.
            </div>
            <button
              type="button"
              onClick={() => {
                setCategory(ALL);
                setQuery("");
              }}
              className="btn-ghost mt-1.5"
            >
              Limpar filtros
            </button>
          </div>
        )}

        {visible.length > 0 && (
          <div className="flex items-center justify-between gap-4 px-6 py-[15px] text-[13px] text-gray-500">
            <div>
              {visible.length === 1
                ? "1 transação"
                : `${visible.length} transações`}
            </div>
            {/* Inert in the design too — kept for layout fidelity. */}
            <span className="link">Ver meses anteriores</span>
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
