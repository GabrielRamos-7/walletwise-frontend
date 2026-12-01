import { Sidebar } from "@/components/sidebar";
import { MetasScreen } from "@/components/metas/metas-screen";
import { getAccounts } from "@/lib/api/accounts";
import { getGoal, getGoals } from "@/lib/api/goals";
import { isFilterId } from "@/lib/goal-status";

function readOne(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function Metas({ searchParams }: PageProps<"/metas">) {
  const params = await searchParams;

  // The filter and the open goal live in the URL, so this server component is
  // the single place the data is fetched from.
  const requested = readOne(params.status);
  const status = isFilterId(requested) ? requested : "todas";
  const goalId = readOne(params.goal);

  const [goals, accounts] = await Promise.all([getGoals(), getAccounts()]);

  // A stale ?goal= - a deleted goal, or a hand-edited URL - just opens nothing.
  const selected =
    goalId && goals.some((goal) => goal.id === goalId)
      ? await getGoal(goalId)
      : null;

  return (
    <div className="relative z-10 font-body grid min-h-screen grid-cols-[248px_1fr] text-ww-text max-[767px]:grid-cols-1">
      <Sidebar active="/metas" />

      <MetasScreen
        goals={goals}
        selected={selected}
        accounts={accounts}
        status={status}
      />
    </div>
  );
}
