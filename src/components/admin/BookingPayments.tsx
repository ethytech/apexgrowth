import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatMoney, formatShortDate } from "@/lib/admin";
import { netOf, roundMoney } from "@/lib/finance";
import { Card } from "@/components/ui/Card";
import { PaymentKindBadge } from "./PaymentKindBadge";

type Row = {
  id: string;
  kind: string;
  amount: number;
  method: string | null;
  note: string | null;
  paid_at: string;
};

export async function BookingPayments({
  bookingId,
  total,
}: {
  bookingId: string;
  total: number;
}) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("payments")
    .select("id,kind,amount,method,note,paid_at")
    .eq("booking_id", bookingId)
    .order("paid_at", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <Card className="p-5">
        <h2 className="mb-2 font-medium">Payments</h2>
        <p role="alert" className="text-sm text-danger">
          {error.message}
        </p>
      </Card>
    );
  }

  const rows = (data ?? []) as Row[];
  const received = netOf(rows);
  const balance = roundMoney(total - received);

  return (
    <Card className="flex flex-col gap-4 p-5">
      <h2 className="font-medium">Payments</h2>

      <dl className="grid grid-cols-3 gap-3 text-sm">
        <div>
          <dt className="text-xs text-muted">Total</dt>
          <dd className="font-medium">{formatMoney(total)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Received</dt>
          <dd className="font-medium">{formatMoney(received)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Balance</dt>
          <dd className="font-medium">{formatMoney(balance)}</dd>
        </div>
      </dl>

      {rows.length === 0 ? (
        <p className="text-sm text-muted">No payments recorded yet.</p>
      ) : (
        <ul className="divide-y divide-border text-sm">
          {rows.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <div className="flex items-center gap-2">
                <PaymentKindBadge kind={p.kind} />
                <span className="text-muted">{formatShortDate(p.paid_at)}</span>
                {p.method && <span className="text-xs text-muted">{p.method}</span>}
              </div>
              <span>{formatMoney(p.kind === "refund" ? -Number(p.amount) : Number(p.amount))}</span>
            </li>
          ))}
        </ul>
      )}

      <Link
        href={`/admin/finance?booking=${bookingId}#record`}
        className="w-fit text-sm underline underline-offset-4 hover:text-foreground"
      >
        Record a payment or refund
      </Link>
    </Card>
  );
}