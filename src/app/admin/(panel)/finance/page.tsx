import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { fetchAll } from "@/lib/fetch-all";
import {
  firstParam,
  formatMoney,
  formatShortDate,
  isUuid,
  related,
} from "@/lib/admin";
import {
  currentMonthKey,
  expenseCategoryLabel,
  roundMoney,
  signedAmount,
} from "@/lib/finance";
import { Card } from "@/components/ui/Card";
import { DeleteRowButton } from "@/components/admin/DeleteRowButton";
import { ExpenseForm } from "@/components/admin/ExpenseForm";
import { PaymentForm, type BookingOption } from "@/components/admin/PaymentForm";
import { PaymentKindBadge } from "@/components/admin/PaymentKindBadge";
import { StatusBadge } from "@/components/admin/StatusBadge";

const LIST_LIMIT = 50;
const BILLABLE = ["approved", "in_progress", "completed"];

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type BookingRef = { reference: string; customer_name: string };

type PaymentRow = {
  id: string;
  booking_id: string | null;
  kind: string;
  amount: number;
  method: string | null;
  note: string | null;
  paid_at: string;
  bookings: BookingRef | BookingRef[] | null;
};

type BookingRow = {
  id: string;
  reference: string;
  customer_name: string;
  service_name: string;
  total_price: number;
  status: string;
};

type ExpenseRow = {
  id: string;
  description: string;
  category: string;
  amount: number;
  spent_at: string;
};

const linkButton =
  "inline-flex h-9 items-center rounded-full border border-border bg-card px-4 text-sm transition-colors hover:border-white/30";

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card className="flex flex-col gap-1 p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="text-2xl font-semibold">{value}</p>
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </Card>
  );
}

export default async function FinancePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const bookingParam = firstParam(sp.booking) ?? "";
  const defaultBookingId = isUuid(bookingParam) ? bookingParam : undefined;

  const supabase = await createClient();

  const [paymentsRes, bookingsRes, expensesRes] = await Promise.all([
    fetchAll<PaymentRow>((a, b) =>
      supabase
        .from("payments")
        .select(
          "id,booking_id,kind,amount,method,note,paid_at,bookings(reference,customer_name)"
        )
        .order("paid_at", { ascending: false })
        .order("id")
        .range(a, b)
    ),
    fetchAll<BookingRow>((a, b) =>
      supabase
        .from("bookings")
        .select("id,reference,customer_name,service_name,total_price,status")
        .order("created_at", { ascending: false })
        .order("id")
        .range(a, b)
    ),
    fetchAll<ExpenseRow>((a, b) =>
      supabase
        .from("expenses")
        .select("id,description,category,amount,spent_at")
        .order("spent_at", { ascending: false })
        .order("id")
        .range(a, b)
    ),
  ]);

  const failure = paymentsRes.error ?? bookingsRes.error ?? expensesRes.error;
  if (failure) {
    return (
      <Card className="p-6">
        <p role="alert" className="text-sm text-danger">
          {failure}
        </p>
      </Card>
    );
  }

  const payments = paymentsRes.rows;
  const bookings = bookingsRes.rows;
  const expenses = expensesRes.rows;

  const netByBooking = new Map<string, number>();
  for (const p of payments) {
    if (!p.booking_id) continue;
    netByBooking.set(p.booking_id, (netByBooking.get(p.booking_id) ?? 0) + signedAmount(p));
  }

  const month = currentMonthKey();
  const sum = (values: number[]) => roundMoney(values.reduce((a, b) => a + b, 0));

  const revenue = sum(payments.map(signedAmount));
  const revenueMonth = sum(payments.filter((p) => p.paid_at.startsWith(month)).map(signedAmount));
  const refundsTotal = sum(payments.filter((p) => p.kind === "refund").map((p) => Number(p.amount)));
  const expensesTotal = sum(expenses.map((e) => Number(e.amount)));
  const expensesMonth = sum(
    expenses.filter((e) => e.spent_at.startsWith(month)).map((e) => Number(e.amount))
  );

  const outstanding = bookings
    .filter((b) => BILLABLE.includes(b.status))
    .map((b) => {
      const received = roundMoney(netByBooking.get(b.id) ?? 0);
      return { ...b, received, balance: roundMoney(Number(b.total_price) - received) };
    })
    .filter((b) => b.balance > 0.004)
    .sort((a, b) => b.balance - a.balance);

  const outstandingTotal = sum(outstanding.map((b) => b.balance));

  const options: BookingOption[] = bookings.map((b) => ({
    id: b.id,
    reference: b.reference,
    customer: b.customer_name,
    service: b.service_name,
    total: Number(b.total_price),
    net: roundMoney(netByBooking.get(b.id) ?? 0),
    status: b.status,
  }));

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold">Finance</h1>
        <p className="mt-1 text-sm text-muted">
          Money you have recorded. Nothing counts until you enter it here.
        </p>
      </div>

      <section aria-label="Key numbers" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Revenue recorded" value={formatMoney(revenue)} hint="Payments minus refunds" />
        <Stat label="Expenses" value={formatMoney(expensesTotal)} hint="All time" />
        <Stat label="Profit" value={formatMoney(roundMoney(revenue - expensesTotal))} hint="Revenue minus expenses" />
        <Stat label="Outstanding" value={formatMoney(outstandingTotal)} hint="Approved work not yet paid" />
        <Stat label="Revenue this month" value={formatMoney(revenueMonth)} />
        <Stat label="Expenses this month" value={formatMoney(expensesMonth)} />
        <Stat label="Profit this month" value={formatMoney(roundMoney(revenueMonth - expensesMonth))} />
        <Stat label="Refunds issued" value={formatMoney(refundsTotal)} hint="All time" />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section id="record" className="scroll-mt-24">
          <Card className="p-5">
            <h2 className="mb-4 font-medium">Record a payment, deposit or refund</h2>
            <PaymentForm bookings={options} defaultBookingId={defaultBookingId} />
          </Card>
        </section>

        <Card className="p-5">
          <h2 className="mb-4 font-medium">Record an expense</h2>
          <ExpenseForm />
        </Card>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="font-medium">Outstanding payments</h2>
        {outstanding.length === 0 ? (
          <Card className="p-8 text-center text-sm text-muted">
            Nothing outstanding. Bookings appear here once approved, until they are fully paid.
          </Card>
        ) : (
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-border text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">Booking</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Total</th>
                    <th className="px-4 py-3 font-medium">Received</th>
                    <th className="px-4 py-3 font-medium">Balance</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {outstanding.map((b) => (
                    <tr key={b.id} className="transition-colors hover:bg-card-hover">
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/bookings/${b.id}`}
                          className="font-mono text-xs underline-offset-4 hover:underline"
                        >
                          {b.reference}
                        </Link>
                      </td>
                      <td className="px-4 py-3">{b.customer_name}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={b.status} />
                      </td>
                      <td className="px-4 py-3">{formatMoney(Number(b.total_price))}</td>
                      <td className="px-4 py-3 text-muted">{formatMoney(b.received)}</td>
                      <td className="px-4 py-3 font-medium">{formatMoney(b.balance)}</td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/admin/finance?booking=${b.id}#record`}
                          className="text-xs underline underline-offset-4"
                        >
                          Record payment
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-medium">Payments</h2>
          <a href="/admin/export?type=payments" className={linkButton}>
            Export CSV
          </a>
        </div>
        {payments.length === 0 ? (
          <Card className="p-8 text-center text-sm text-muted">No payments recorded yet.</Card>
        ) : (
          <>
            <Card className="overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-left text-sm">
                  <thead className="border-b border-border text-xs uppercase tracking-wider text-muted">
                    <tr>
                      <th className="px-4 py-3 font-medium">Date</th>
                      <th className="px-4 py-3 font-medium">Booking</th>
                      <th className="px-4 py-3 font-medium">Type</th>
                      <th className="px-4 py-3 font-medium">Amount</th>
                      <th className="px-4 py-3 font-medium">Method</th>
                      <th className="px-4 py-3 font-medium">Note</th>
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {payments.slice(0, LIST_LIMIT).map((p) => {
                      const ref = related(p.bookings);
                      return (
                        <tr key={p.id} className="transition-colors hover:bg-card-hover">
                          <td className="px-4 py-3 text-muted">{formatShortDate(p.paid_at)}</td>
                          <td className="px-4 py-3">
                            {p.booking_id && ref ? (
                              <Link
                                href={`/admin/bookings/${p.booking_id}`}
                                className="underline-offset-4 hover:underline"
                              >
                                <span className="font-mono text-xs">{ref.reference}</span>
                                <span className="block text-xs text-muted">{ref.customer_name}</span>
                              </Link>
                            ) : (
                              <span className="text-muted">Deleted booking</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <PaymentKindBadge kind={p.kind} />
                          </td>
                          <td className="px-4 py-3 font-medium">{formatMoney(signedAmount(p))}</td>
                          <td className="px-4 py-3 text-muted">{p.method ?? "-"}</td>
                          <td className="max-w-[16rem] truncate px-4 py-3 text-muted">{p.note ?? "-"}</td>
                          <td className="px-4 py-3 text-right">
                            <DeleteRowButton table="payments" id={p.id} label="payment" />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
            {payments.length > LIST_LIMIT && (
              <p className="text-xs text-muted">
                Showing the latest {LIST_LIMIT} of {payments.length}. Export the CSV for all of them.
              </p>
            )}
          </>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-medium">Expenses</h2>
          <a href="/admin/export?type=expenses" className={linkButton}>
            Export CSV
          </a>
        </div>
        {expenses.length === 0 ? (
          <Card className="p-8 text-center text-sm text-muted">No expenses recorded yet.</Card>
        ) : (
          <>
            <Card className="overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="border-b border-border text-xs uppercase tracking-wider text-muted">
                    <tr>
                      <th className="px-4 py-3 font-medium">Date</th>
                      <th className="px-4 py-3 font-medium">Description</th>
                      <th className="px-4 py-3 font-medium">Category</th>
                      <th className="px-4 py-3 font-medium">Amount</th>
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {expenses.slice(0, LIST_LIMIT).map((e) => (
                      <tr key={e.id} className="transition-colors hover:bg-card-hover">
                        <td className="px-4 py-3 text-muted">{formatShortDate(e.spent_at)}</td>
                        <td className="px-4 py-3">{e.description}</td>
                        <td className="px-4 py-3 text-muted">{expenseCategoryLabel(e.category)}</td>
                        <td className="px-4 py-3 font-medium">{formatMoney(Number(e.amount))}</td>
                        <td className="px-4 py-3 text-right">
                          <DeleteRowButton table="expenses" id={e.id} label="expense" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
            {expenses.length > LIST_LIMIT && (
              <p className="text-xs text-muted">
                Showing the latest {LIST_LIMIT} of {expenses.length}. Export the CSV for all of them.
              </p>
            )}
          </>
        )}
      </section>
    </div>
  );
}