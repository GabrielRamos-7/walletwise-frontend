import { Sidebar } from "@/components/sidebar";
import { CalendarScreen } from "@/components/calendario/calendar-screen";
import { getAccounts } from "@/lib/api/accounts";
import { getCalendar } from "@/lib/api/calendar";
import { toMonthKey } from "@/lib/format";

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

export default async function Calendario({
  searchParams,
}: PageProps<"/calendario">) {
  const params = await searchParams;

  // The visible month lives in the URL; a missing or hand-mangled one falls
  // back to the current month rather than erroring.
  const requested = Array.isArray(params.month)
    ? params.month[0]
    : params.month;
  const month =
    requested && MONTH.test(requested) ? requested : toMonthKey(new Date());

  const [data, accounts] = await Promise.all([
    getCalendar(month),
    getAccounts(),
  ]);

  return (
    <div className="relative z-10 font-body grid min-h-screen grid-cols-[248px_minmax(0,1fr)] text-ww-text max-[767px]:grid-cols-1">
      <Sidebar active="/calendario" />

      <CalendarScreen data={data} accounts={accounts} />
    </div>
  );
}
