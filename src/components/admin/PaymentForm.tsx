"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatMoney } from "@/lib/admin";
import { isoDate } from "@/lib/booking";
import {
  paymentKindLabel,
  paymentKinds,
  paymentMethods,
  parseAmount,
  roundMoney,
} from "@/lib/finance";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Field, fieldClass } from "@/components/booking/Field";
import { Button } from "@/components/ui/Button";

export type BookingOption = {
  id: string;
  reference: string;
  customer: string;
  service: string;
  total: number;
  net: number;
  status: string;
};

const selectClass = cn(fieldClass, "[color-scheme:dark]");
const CLOSED = ["cancelled", "rejected"];

function databaseMessage(message: string) {
  if (message.includes("payment_too_large"))
    return "That is more than the remaining balance. Refresh the page and try again.";
  if (message.includes("refund_too_large"))
    return "That is more than has been received for this booking.";
  return `Could not save: ${message}`;
}

export function PaymentForm({
  bookings,
  defaultBookingId,
}: {
  bookings: BookingOption[];
  defaultBookingId?: string;
}) {
  const router = useRouter();
  const [kind, setKind] = useState("payment");
  const [bookingId, setBookingId] = useState(defaultBookingId ?? "");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState(paymentMethods[0]);
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  function eligibleFor(k: string) {
    return bookings.filter((b) =>
      k === "refund"
        ? b.net > 0.004
        : !CLOSED.includes(b.status) && b.total - b.net > 0.004
    );
  }

  const eligible = eligibleFor(kind);
  const selected = eligible.find((b) => b.id === bookingId);
  const limit = selected
    ? roundMoney(kind === "refund" ? selected.net : selected.total - selected.net)
    : 0;

  function changeKind(next: string) {
    setKind(next);
    setMessage(null);
    if (!eligibleFor(next).some((b) => b.id === bookingId)) setBookingId("");
  }

  function fail(text: string) {
    setMessage({ type: "error", text });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    const when = date || isoDate(0);
    const parsed = parseAmount(amount);

    if (!selected) return fail("Choose a booking.");
    if (parsed === null)
      return fail("Enter an amount greater than 0, with up to 2 decimals.");
    if (parsed > limit + 0.004)
      return fail(
        kind === "refund"
          ? `You can refund at most ${formatMoney(limit)}.`
          : `That is more than the remaining balance of ${formatMoney(limit)}.`
      );
    if (!/^\d{4}-\d{2}-\d{2}$/.test(when) || when > isoDate(1))
      return fail("The date cannot be in the future.");
    if (note.trim().length > 500) return fail("The note can be up to 500 characters.");

    setBusy(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from("payments")
      .insert({
        booking_id: selected.id,
        kind,
        amount: parsed,
        method: method || null,
        note: note.trim() || null,
        paid_at: when,
        created_by: user?.id ?? null,
      })
      .select("id");

    setBusy(false);

    if (error || !data || data.length === 0) {
      return fail(error ? databaseMessage(error.message) : "Nothing was saved.");
    }

    setMessage({
      type: "ok",
      text: `${paymentKindLabel(kind)} of ${formatMoney(parsed)} recorded for ${selected.reference}.`,
    });
    setAmount("");
    setNote("");
    if (parsed >= limit - 0.004) setBookingId("");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <p className="text-sm text-muted">
        Only record money you have actually received or sent back.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="pay-kind" label="Type">
          <select
            id="pay-kind"
            value={kind}
            onChange={(e) => changeKind(e.target.value)}
            className={selectClass}
          >
            {paymentKinds.map((k) => (
              <option key={k.value} value={k.value}>
                {k.label}
              </option>
            ))}
          </select>
        </Field>

        <Field id="pay-date" label="Date" optional hint="Leave empty for today.">
          <input
            id="pay-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={selectClass}
          />
        </Field>
      </div>

      <Field
        id="pay-booking"
        label="Booking"
        hint={
          eligible.length === 0
            ? kind === "refund"
              ? "No booking has received any money yet."
              : "No booking has a balance to pay right now."
            : undefined
        }
      >
        <select
          id="pay-booking"
          value={selected ? selected.id : ""}
          onChange={(e) => setBookingId(e.target.value)}
          className={selectClass}
        >
          <option value="">Choose a booking</option>
          {eligible.map((b) => (
            <option key={b.id} value={b.id}>
              {b.reference} · {b.customer} · {b.service} ·{" "}
              {kind === "refund"
                ? `received ${formatMoney(b.net)}`
                : `balance ${formatMoney(b.total - b.net)}`}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          id="pay-amount"
          label="Amount (USD)"
          hint={
            selected
              ? kind === "refund"
                ? `Up to ${formatMoney(limit)} can be refunded.`
                : `Remaining balance: ${formatMoney(limit)}.`
              : undefined
          }
        >
          <input
            id="pay-amount"
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={fieldClass}
          />
          {selected && (
            <button
              type="button"
              onClick={() => setAmount(limit.toFixed(2))}
              className="w-fit text-xs text-muted underline underline-offset-4 hover:text-foreground"
            >
              Use {formatMoney(limit)}
            </button>
          )}
        </Field>

        <Field id="pay-method" label="Method">
          <select
            id="pay-method"
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className={selectClass}
          >
            {paymentMethods.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field id="pay-note" label="Note" optional>
        <input
          id="pay-note"
          maxLength={500}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="For example: first half, transfer reference"
          className={fieldClass}
        />
      </Field>

      {message && (
        <p
          role="status"
          className={cn("text-sm", message.type === "ok" ? "text-success" : "text-danger")}
        >
          {message.text}
        </p>
      )}

      <div>
        <Button type="submit" disabled={busy}>
          {busy ? "Saving..." : `Record ${paymentKindLabel(kind).toLowerCase()}`}
        </Button>
      </div>
    </form>
  );
}