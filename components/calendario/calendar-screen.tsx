"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RecurrenceFormModal } from "@/components/recorrentes/recurrence-form-modal";
import { TransactionFormModal } from "@/components/transactions/transaction-form-modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { toast } from "@/components/ui/toast";
import { useEscape } from "@/components/ui/use-escape";
import type { Account } from "@/lib/api/accounts";
import {
  buildWeeks,
  EVENT_COLORS,
  spansOf,
  type CalendarEvent,
  type CalendarResponse,
} from "@/lib/calendar";
import { toIsoDate } from "@/lib/format";
import { CalendarHeader } from "./calendar-header";
import type { AddKind } from "./day-menu";
import { DayPopover, POPOVER_WIDTH } from "./day-popover";
import { EventFormModal } from "./event-form-modal";
import { MonthGrid } from "./month-grid";

/** Which form is open, for which day - and, for an event edit, which event. */
type Modal =
  | { kind: "transaction" | "recurrence"; date: string }
  | { kind: "event"; date: string; event?: CalendarEvent }
  | null;

/** How far down the viewport a popover may start before it is pulled up. */
const POPOVER_MAX_TOP = 520;

export function CalendarScreen({
  data,
  accounts,
}: {
  data: CalendarResponse;
  accounts: Account[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const todayIso = toIsoDate(new Date());

  const [menuIso, setMenuIso] = useState<string | null>(null);
  const [selected, setSelected] = useState<{
    iso: string;
    top: number;
    left: number;
  } | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [modal, setModal] = useState<Modal>(null);
  const [deleting, setDeleting] = useState<CalendarEvent | null>(null);
  const [deletePending, setDeletePending] = useState(false);

  const weeks = buildWeeks(data);
  const spans = spansOf(data);

  const closeOverlays = useCallback(() => {
    setMenuIso(null);
    setSelected(null);
    setPickerOpen(false);
  }, []);

  useEscape(closeOverlays);

  // Clicking anywhere outside a menu, popover or day cell closes them. Those
  // elements carry `data-keep`; the modals are outside this rule since they
  // close the overlays themselves when they open.
  useEffect(() => {
    function onMouseDown(event: MouseEvent) {
      if ((event.target as HTMLElement).closest("[data-keep]")) return;
      closeOverlays();
    }
    // The day popover is fixed-positioned against the cell it came from, so a
    // scroll would leave it pointing at the wrong day.
    function onScroll() {
      setSelected(null);
    }

    document.addEventListener("mousedown", onMouseDown);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("scroll", onScroll);
    };
  }, [closeOverlays]);

  /** URL-driven, like the dashboard filters: the server component refetches. */
  function navigate(month: string) {
    closeOverlays();
    startTransition(() => {
      router.push(`/calendario?month=${month}`, { scroll: false });
    });
  }

  /** Opens beside the cell, flipping to its left when the right has no room. */
  function selectDay(iso: string, cell: HTMLElement) {
    setMenuIso(null);
    if (selected?.iso === iso) {
      setSelected(null);
      return;
    }

    const rect = cell.getBoundingClientRect();
    const fitsRight = rect.right + 8 + POPOVER_WIDTH <= window.innerWidth - 8;
    setSelected({
      iso,
      top: Math.max(
        8,
        Math.min(rect.top, window.innerHeight - POPOVER_MAX_TOP),
      ),
      left: fitsRight
        ? rect.right + 8
        : Math.max(8, rect.left - 8 - POPOVER_WIDTH),
    });
  }

  function open(kind: AddKind, date: string) {
    closeOverlays();
    setModal({ kind, date });
  }

  async function confirmDelete() {
    if (!deleting || deletePending) return;
    setDeletePending(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/calendar/events/${deleting.id}`,
        // The session cookie lives on the API's origin.
        { method: "DELETE", credentials: "include" },
      );

      if (!response.ok) throw new Error(String(response.status));

      toast.add({ type: "success", title: `${deleting.title} excluído` });
      setDeleting(null);
      router.refresh();
    } catch {
      toast.add({
        type: "error",
        title: "Não foi possível excluir o evento",
        description: "Tente novamente.",
      });
    } finally {
      setDeletePending(false);
    }
  }

  return (
    <main className="relative flex min-w-0 flex-col gap-6 px-12 pt-10 pb-16 max-[767px]:px-3 max-[767px]:pt-24 max-[767px]:pb-12">
      <div className="cb-noise pointer-events-none absolute inset-0" />
      <CalendarHeader
        month={data.month}
        pending={isPending}
        pickerOpen={pickerOpen}
        onPickerOpenChange={(next) => {
          setMenuIso(null);
          setSelected(null);
          setPickerOpen(next);
        }}
        onNavigate={navigate}
      />

      <MonthGrid
        weeks={weeks}
        spans={spans}
        data={data}
        todayIso={todayIso}
        selectedIso={selected?.iso ?? null}
        menuIso={menuIso}
        onSelect={selectDay}
        onMenuToggle={(iso) => {
          setSelected(null);
          setPickerOpen(false);
          setMenuIso((current) => (current === iso ? null : iso));
        }}
        onAdd={open}
      />

      {selected && (
        <DayPopover
          key={selected.iso}
          iso={selected.iso}
          data={data}
          spans={spans}
          position={{ top: selected.top, left: selected.left }}
          onClose={() => setSelected(null)}
          onAddTransaction={() => open("transaction", selected.iso)}
          onAddEvent={() => open("event", selected.iso)}
          onEditEvent={(event) => {
            closeOverlays();
            setModal({ kind: "event", date: selected.iso, event });
          }}
          onDeleteEvent={(event) => {
            closeOverlays();
            setDeleting(event);
          }}
        />
      )}

      {modal?.kind === "transaction" && (
        <TransactionFormModal
          accounts={accounts}
          initialDate={modal.date}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.kind === "recurrence" && (
        <RecurrenceFormModal
          accounts={accounts}
          initialDate={modal.date}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.kind === "event" && (
        <EventFormModal
          key={modal.event?.id ?? "new"}
          event={modal.event}
          initialDate={modal.date}
          // Rotates through the palette, so consecutive new events differ.
          defaultColor={EVENT_COLORS[data.events.length % EVENT_COLORS.length]}
          onClose={() => setModal(null)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Excluir evento?"
          confirmLabel="Excluir"
          pendingLabel="Excluindo..."
          tone="danger"
          pending={deletePending}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        >
          “{deleting.title}” será removido do calendário. Esta ação não pode ser
          desfeita.
        </ConfirmDialog>
      )}
    </main>
  );
}
