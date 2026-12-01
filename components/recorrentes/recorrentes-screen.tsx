"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";
import type { Account } from "@/lib/api/accounts";
import { toIsoDate } from "@/lib/format";
import type { RecurrencesResponse, RecurrentTransaction } from "@/lib/recurrences";
import { AgendaCard } from "./agenda-card";
import { Plus } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyRecorrentes } from "./empty-recorrentes";
import { ManageCard } from "./manage-card";
import { MonthStrip } from "./month-strip";
import { RecurrenceFormModal } from "./recurrence-form-modal";
import { SummaryPanel } from "./summary-panel";

/** The form is closed, open for a new rule, or open on an existing one. */
type FormState = { rule?: RecurrentTransaction } | null;

export function RecorrentesScreen({
  data,
  accounts,
}: {
  data: RecurrencesResponse;
  accounts: Account[];
}) {
  const router = useRouter();
  const todayIso = toIsoDate(new Date());

  const [form, setForm] = useState<FormState>(null);
  const [pausing, setPausing] = useState<RecurrentTransaction | null>(null);
  const [deleting, setDeleting] = useState<RecurrentTransaction | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const api = `${process.env.NEXT_PUBLIC_API_URL}/api/recurrent-transactions`;

  /** Pause or resume. Resuming fires straight away; pausing is confirmed first. */
  async function setActive(rule: RecurrentTransaction, active: boolean) {
    if (pendingId) return;
    setPendingId(rule.id);

    try {
      const response = await fetch(`${api}/${rule.id}/active`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        // The session cookie lives on the API's origin.
        credentials: "include",
        body: JSON.stringify({ active }),
      });

      if (!response.ok) throw new Error(String(response.status));

      toast.add({
        type: "success",
        title: active ? "Recorrência retomada" : "Recorrência pausada",
        description: rule.name,
      });
      setPausing(null);
      router.refresh();
    } catch {
      toast.add({
        type: "error",
        title: active
          ? "Não foi possível retomar a recorrência"
          : "Não foi possível pausar a recorrência",
        description: "Tente novamente.",
      });
    } finally {
      setPendingId(null);
    }
  }

  async function confirmDelete() {
    if (!deleting || pendingId) return;
    setPendingId(deleting.id);

    try {
      const response = await fetch(`${api}/${deleting.id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) throw new Error(String(response.status));

      toast.add({ type: "success", title: `${deleting.name} excluída` });
      setDeleting(null);
      router.refresh();
    } catch {
      toast.add({
        type: "error",
        title: "Não foi possível excluir a recorrência",
        description: "Tente novamente.",
      });
    } finally {
      setPendingId(null);
    }
  }

  const hasRules = data.recurrentTransactions.length > 0;

  return (
    <main className="relative flex min-w-0 flex-col gap-7 px-12 pt-10 pb-16 max-[767px]:px-5 max-[767px]:pt-24 max-[767px]:pb-12">
      <div className="cb-noise pointer-events-none absolute inset-0" />
      <div className="flex flex-wrap items-center justify-between gap-6">
        <h1 className="font-geist text-[38px] leading-none font-light tracking-tight">
          Transações <span className="cb-gradient-text">recorrentes</span>
        </h1>
        <button
          type="button"
          onClick={() => setForm({})}
          data-ripple
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={16} aria-hidden />
          Nova recorrência
        </button>
      </div>

      {hasRules ? (
        <div className="flex flex-col gap-5">
          <SummaryPanel data={data} />

          <MonthStrip
            month={data.month}
            occurrences={data.occurrences}
            todayIso={todayIso}
          />

          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,380px),1fr))] items-start gap-5">
            <AgendaCard occurrences={data.occurrences} todayIso={todayIso} />
            <ManageCard
              rules={data.recurrentTransactions}
              pendingId={pendingId}
              onPause={setPausing}
              onResume={(rule) => setActive(rule, true)}
              onEdit={(rule) => setForm({ rule })}
              onDelete={setDeleting}
            />
          </div>
        </div>
      ) : (
        <EmptyRecorrentes onCreate={() => setForm({})} />
      )}

      {form && (
        <RecurrenceFormModal
          key={form.rule?.id ?? "new"}
          accounts={accounts}
          rule={form.rule}
          onClose={() => setForm(null)}
        />
      )}

      {pausing && (
        <ConfirmDialog
          title="Pausar recorrência?"
          confirmLabel="Pausar"
          pendingLabel="Pausando..."
          tone="accent"
          pending={pendingId === pausing.id}
          onConfirm={() => setActive(pausing, false)}
          onCancel={() => setPausing(null)}
        >
          “{pausing.name}” não gerará novos lançamentos até ser retomada. Você
          pode retomar a qualquer momento.
        </ConfirmDialog>
      )}

      {deleting && (
        <ConfirmDialog
          title="Excluir recorrência?"
          confirmLabel="Excluir"
          pendingLabel="Excluindo..."
          tone="danger"
          pending={pendingId === deleting.id}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        >
          “{deleting.name}” deixará de gerar lançamentos. As transações já
          realizadas permanecem no histórico.
        </ConfirmDialog>
      )}
    </main>
  );
}
