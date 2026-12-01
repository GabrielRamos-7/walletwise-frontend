"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";
import { DeleteGoalDialog } from "./delete-goal-dialog";
import { DrawerShell } from "./drawer-shell";
import { EmptyMetas } from "./empty-metas";
import { GoalDetail } from "./goal-detail";
import { GoalRow } from "./goal-row";
import { GoalsHeader } from "./goals-header";
import { NewGoalForm } from "./new-goal-form";
import { StatusFilters } from "./status-filters";
import { useMetasUrl } from "./use-metas-url";
import type { Account } from "@/lib/api/accounts";
import type { GoalDetail as GoalDetailData, GoalSummary } from "@/lib/goals";
import {
  deriveGoal,
  headlineFor,
  matchesFilter,
  GOAL_FILTERS,
  type GoalFilterId,
} from "@/lib/goal-status";

export function MetasScreen({
  goals,
  selected,
  accounts,
  status,
}: {
  goals: GoalSummary[];
  selected: GoalDetailData | null;
  accounts: Account[];
  status: GoalFilterId;
}) {
  const router = useRouter();
  const { update, isPending } = useMetasUrl({
    status,
    goalId: selected?.id ?? null,
  });
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<GoalSummary | null>(null);
  const [deleting, setDeleting] = useState<GoalSummary | null>(null);
  const [deletePending, setDeletePending] = useState(false);

  async function confirmDelete() {
    if (!deleting || deletePending) return;
    setDeletePending(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/goals/${deleting.id}`,
        // The session cookie lives on the API's origin.
        { method: "DELETE", credentials: "include" },
      );

      if (!response.ok) throw new Error(String(response.status));

      // Closing the drawer first: leaving ?goal= pointing at a deleted row
      // would just open nothing on the next render.
      if (selected?.id === deleting.id) update({ goalId: null });

      toast.add({ type: "success", title: `${deleting.name} excluída` });
      setDeleting(null);
      setDeletePending(false);
      router.refresh();
    } catch {
      toast.add({
        type: "error",
        title: "Não foi possível excluir a meta",
        description: "Tente novamente.",
      });
      setDeletePending(false);
    }
  }

  const rows = goals.map((goal) => ({ goal, derived: deriveGoal(goal) }));
  const active = rows.filter((row) => row.goal.status === "ACTIVE");

  // Counts are over the whole set, so they do not change as the view filters.
  const counts = Object.fromEntries(
    GOAL_FILTERS.map((filter) => [
      filter.id,
      rows.filter((row) => matchesFilter(row.derived.kind, filter.id)).length,
    ]),
  ) as Record<GoalFilterId, number>;

  const visible = rows.filter((row) => matchesFilter(row.derived.kind, status));

  const totals = rows.reduce(
    (sum, row) => ({
      current: sum.current + row.derived.current,
      target: sum.target + row.derived.target,
    }),
    { current: 0, target: 0 },
  );

  const hasGoals = goals.length > 0;

  return (
    <main className="relative flex min-w-0 flex-col gap-7 px-12 pt-10 pb-16 max-[767px]:px-5 max-[767px]:pt-24 max-[767px]:pb-12">
      <div className="cb-noise pointer-events-none absolute inset-0" />
      <GoalsHeader
        headline={
          hasGoals
            ? headlineFor(
                active.map((row) => row.derived),
                active.length,
              )
            : "Nenhuma meta criada ainda."
        }
        totalCurrent={totals.current}
        totalTarget={totals.target}
        onNewGoal={() => setCreating(true)}
      />

      {hasGoals ? (
        <>
          <StatusFilters
            active={status}
            counts={counts}
            pending={isPending}
            onSelect={(next) => update({ status: next })}
          />

          <div className="card overflow-hidden">
            {visible.length === 0 ? (
              <p className="px-[22px] py-9 text-center text-[13px] text-gray-400">
                Nenhuma meta neste filtro.
              </p>
            ) : (
              <ul>
                {visible.map((row) => (
                  <GoalRow
                    key={row.goal.id}
                    goal={row.goal}
                    derived={row.derived}
                    selected={selected?.id === row.goal.id}
                    onSelect={() =>
                      update({
                        goalId:
                          selected?.id === row.goal.id ? null : row.goal.id,
                      })
                    }
                    onEdit={() => setEditing(row.goal)}
                    onDelete={() => setDeleting(row.goal)}
                  />
                ))}
              </ul>
            )}
          </div>
        </>
      ) : (
        <EmptyMetas onCreate={() => setCreating(true)} />
      )}

      {selected && !creating && !editing && (
        <DrawerShell
          label="Detalhe da meta"
          onClose={() => update({ goalId: null })}
        >
          {/* Keyed on the goal: switching goals remounts, which is what clears
              the pace toggle, any open ledger form, the status line and a
              pending undo rather than carrying them across. */}
          <GoalDetail
            key={selected.id}
            goal={selected}
            accounts={accounts}
          />
        </DrawerShell>
      )}

      {creating && (
        <DrawerShell label="Nova meta" onClose={() => setCreating(false)}>
          <NewGoalForm onDone={() => setCreating(false)} />
        </DrawerShell>
      )}

      {editing && (
        <DrawerShell label="Editar meta" onClose={() => setEditing(null)}>
          <NewGoalForm
            key={editing.id}
            goal={editing}
            onDone={() => setEditing(null)}
          />
        </DrawerShell>
      )}

      {deleting && (
        <DeleteGoalDialog
          name={deleting.name}
          pending={deletePending}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </main>
  );
}
