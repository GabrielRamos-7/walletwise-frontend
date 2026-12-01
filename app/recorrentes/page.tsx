import { Sidebar } from "@/components/sidebar";
import { RecorrentesScreen } from "@/components/recorrentes/recorrentes-screen";
import { getAccounts } from "@/lib/api/accounts";
import { getRecurrentTransactions } from "@/lib/api/recurrent-transactions";

export default async function Recorrentes() {
  // Everything is the current month, so there is nothing to read off the URL.
  const [data, accounts] = await Promise.all([
    getRecurrentTransactions(),
    getAccounts(),
  ]);

  return (
    <div className="relative z-10 font-body grid min-h-screen grid-cols-[248px_1fr] text-ww-text max-[767px]:grid-cols-1">
      <Sidebar active="/recorrentes" />

      <RecorrentesScreen data={data} accounts={accounts} />
    </div>
  );
}
