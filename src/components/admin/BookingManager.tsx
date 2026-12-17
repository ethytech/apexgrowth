"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { bookingStatuses, paymentStatuses, statusLabel } from "@/lib/admin";
import { cn } from "@/lib/utils";
import { fieldClass } from "@/components/booking/Field";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

type Message = { type: "ok" | "error"; text: string } | null;

type Props = {
  id: string;
  status: string;
  paymentStatus: string;
  notes: string;
  date: string;
  time: string;
};

export function BookingManager({ id, status, paymentStatus, notes, date, time }: Props) {
  const router = useRouter();
  const [currentStatus, setCurrentStatus] = useState(status);
  const [currentPayment, setCurrentPayment] = useState(paymentStatus);
  const [noteText, setNoteText] = useState(notes);
  const [newDate, setNewDate] = useState(date);
  const [newTime, setNewTime] = useState(time);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function save(patch: Record<string, unknown>, success: string) {
    setBusy(true);
    setMessage(null);

    const { data, error } = await createClient()
      .from("bookings")
      .update(patch)
      .eq("id", id)
      .select("id");

    setBusy(false);

    if (error) {
      setMessage({ type: "error", text: `Could not save: ${error.message}` });
      return false;
    }
    if (!data || data.length === 0) {
      setMessage({
        type: "error",
        text: "Nothing was saved. The booking may have been removed, or you may not have permission.",
      });
      return false;
    }

    setMessage({ type: "ok", text: success });
    router.refresh();
    return true;
  }

  async function changeStatus(next: string) {
    if (next === currentStatus) return;
    if (await save({ status: next }, `Status set to ${statusLabel(next)}.`)) {
      setCurrentStatus(next);
    }
  }

  async function changePayment(next: string) {
    if (next === currentPayment) return;
    const label = paymentStatuses.find((p) => p.value === next)?.label ?? next;
    if (await save({ payment_status: next }, `Payment marked as ${label}.`)) {
      setCurrentPayment(next);
    }
  }

  async function saveNotes() {
    await save({ internal_notes: noteText.trim() || null }, "Notes saved.");
  }

  async function reschedule() {
    if (!newDate || !newTime) {
      setMessage({ type: "error", text: "Choose both a date and a time." });
      return;
    }
    await save(
      { consultation_date: newDate, consultation_time: newTime },
      "Consultation rescheduled."
    );
  }

  async function remove() {
    setBusy(true);
    setMessage(null);

    const { data, error } = await createClient()
      .from("bookings")
      .delete()
      .eq("id", id)
      .select("id");

    if (error || !data || data.length === 0) {
      setBusy(false);
      setMessage({
        type: "error",
        text: error
          ? `Could not delete: ${error.message}`
          : "Could not delete. The booking may already be removed.",
      });
      return;
    }

    router.push("/admin/bookings");
    router.refresh();
  }

  return (
    <Card className="flex flex-col gap-6 p-5">
      <h2 className="font-medium">Manage booking</h2>

      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted">Quick actions</p>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            disabled={busy || currentStatus === "approved"}
            onClick={() => changeStatus("approved")}
          >
            <Check className="h-4 w-4" /> Approve
          </Button>
          <Button
            size="sm"
            variant="secondary"
            disabled={busy || currentStatus === "rejected"}
            onClick={() => changeStatus("rejected")}
          >
            <X className="h-4 w-4" /> Reject
          </Button>
          <Button
            size="sm"
            variant="secondary"
            disabled={busy || currentStatus === "cancelled"}
            onClick={() => changeStatus("cancelled")}
          >
            Cancel booking
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <div className="flex flex-col gap-2">
          <label htmlFor="status" className="text-sm font-medium">
            Status
          </label>
          <select
            id="status"
            value={currentStatus}
            disabled={busy}
            onChange={(e) => changeStatus(e.target.value)}
            className={cn(fieldClass, "[color-scheme:dark]")}
          >
            {bookingStatuses.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="payment" className="text-sm font-medium">
            Payment status
          </label>
          <select
            id="payment"
            value={currentPayment}
            disabled={busy}
            onChange={(e) => changePayment(e.target.value)}
            className={cn(fieldClass, "[color-scheme:dark]")}
          >
            {paymentStatuses.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-muted">
            Only mark Paid after you have actually received the payment.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="notes" className="text-sm font-medium">
          Internal notes
        </label>
        <textarea
          id="notes"
          rows={4}
          maxLength={2000}
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder="Only you can see these notes."
          className={fieldClass}
        />
        <div>
          <Button size="sm" variant="secondary" disabled={busy} onClick={saveNotes}>
            Save notes
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">Reschedule consultation</p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
          <input
            type="date"
            aria-label="New consultation date"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            className={cn(fieldClass, "[color-scheme:dark]")}
          />
          <input
            type="time"
            aria-label="New consultation time"
            value={newTime}
            onChange={(e) => setNewTime(e.target.value)}
            className={cn(fieldClass, "[color-scheme:dark]")}
          />
        </div>
        <div>
          <Button size="sm" variant="secondary" disabled={busy} onClick={reschedule}>
            Save new time
          </Button>
        </div>
      </div>

      <div role="status" aria-live="polite">
        {message && (
          <p className={cn("text-sm", message.type === "ok" ? "text-success" : "text-danger")}>
            {message.text}
          </p>
        )}
      </div>

      <div className="border-t border-border pt-5">
        {!confirmDelete ? (
          <Button
            size="sm"
            variant="ghost"
            disabled={busy}
            onClick={() => setConfirmDelete(true)}
            className="text-danger hover:text-danger"
          >
            <Trash2 className="h-4 w-4" /> Delete booking
          </Button>
        ) : (
          <div className="flex flex-col gap-3 rounded-xl border border-danger/40 bg-danger/10 p-4">
            <p className="text-sm">
              Delete this booking permanently? This cannot be undone. To keep a record,
              use Cancelled or Rejected instead.
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                disabled={busy}
                onClick={remove}
                className="bg-danger text-background hover:bg-danger/85"
              >
                {busy ? "Deleting..." : "Yes, delete"}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={busy}
                onClick={() => setConfirmDelete(false)}
              >
                Keep it
              </Button>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}