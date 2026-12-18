import { createClient } from "@/lib/supabase/server";
import { fetchAll } from "@/lib/fetch-all";
import { formatMoney } from "@/lib/admin";
import {
  lastMonths,
  lastWeeks,
  monthLabel,
  roundMoney,
  signedAmount,
  weekLabel,
  weekStart,
} from "@/lib/finance";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { fieldClass } from "@/components/booking/Field";

const APPROVED = ["approved", "in_progress", "completed"];

type B = {
  id: string;
  service_name: string;
  status: string;
  total_price: number;
  client_id: string | null;
  created_at: string;
};
type P = { booking_id: string | null; kind: string; amount: number; paid_at: string };
type E = { amount: number; spent_at: string };
type C = { id: string; created_at: string };

const th = "px-4 py-3 font-medium";
const td = "px-4 py-3";

function Stat({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <Card className="flex flex-col gap-1 p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="text-2xl font-semibold">{value}</p>
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </Card>
  );
}

function TableCard({ children, min }: { children: React.ReactNode; min: string }) {
  return (
    <Card className="overflow-hidden p-0">
      <div className="overflow-x-auto">
        <table className={`w-full ${min} text-left text-sm`}>{children}</table>
      </div>
    </Card>
  );
}

export default async function ReportsPage() {
  const supabase = await createClient();

  const [bRes, pRes, eRes, cRes] = await Promise.all([
    fetchAll<B>((a, b) =>
      supabase
        .from("bookings")
        .select("id,service_name,status,total_price,client_id,created_at")
        .order("created_at", { ascending: false })
        .order("id")
        .range(a, b)
    ),
    fetchAll<P>((a, b) =>
      supabase
        .from("payments")
        .select("booking_id,kind,amount,paid_at")
        .order("paid_at", { ascending: false })
        .order("id")
        .range(a, b)
    ),
    fetchAll<E>((a, b) =>
      supabase
        .from("expenses")
        .select("amount,spent_at")
        .order("spent_at", { ascending: false })
        .order("id")
        .range(a, b)
    ),
    fetchAll<C>((a, b) =>
      supabase
        .from("clients")
        .select("id,created_at")
        .order("created_at", { ascending: false })
        .order("id")
        .range(a, b)
    ),
  ]);

  const failure = bRes.error ?? pRes.error ?? eRes.error ?? cRes.error;
  if (failure) {
    return (
      <Card className="p-6">
        <p role="alert" className="text-sm text-danger">
          {failure}
        </p>
      </Card>
    );
  }

  const bookings = bRes.rows;
  const payments = pRes.rows;
  const expenses = eRes.rows;
  const clients = cRes.rows;

  const sum = (values: number[]) => roundMoney(values.reduce((a, b) => a + b, 0));
  const count = (status: string) => bookings.filter((b) => b.status === status).length;

  const open = count("new") + count("pending");
  const approvedPlus = bookings.filter((b) => APPROVED.includes(b.status)).length;
  const rejected = count("rejected");
  const cancelled = count("cancelled");
  const reviewed = approvedPlus + rejected;
  const approvalRate = reviewed > 0 ? Math.round((approvedPlus / reviewed) * 100) : null;

  const revenue = sum(payments.map(signedAmount));
  const expensesTotal = sum(expenses.map((e) => Number(e.amount)));

  // By service
  const bookingById = new Map(bookings.map((b) => [b.id, b]));
  const byService = new Map<
    string,
    { bookings: number; approved: number; value: number; revenue: number }
  >();
  for (const b of bookings) {
    const s = byService.get(b.service_name) ?? { bookings: 0, approved: 0, value: 0, revenue: 0 };
    s.bookings += 1;
    if (APPROVED.includes(b.status)) {
      s.approved += 1;
      s.value += Number(b.total_price);
    }
    byService.set(b.service_name, s);
  }
  for (const p of payments) {
    if (!p.booking_id) continue;
    const b = bookingById.get(p.booking_id);
    const s = b ? byService.get(b.service_name) : undefined;
    if (s) s.revenue += signedAmount(p);
  }
  const serviceRows = [...byService.entries()].sort((a, b) => b[1].bookings - a[1].bookings);

  // Clients
  const perClient = new Map<string, number>();
  for (const b of bookings) {
    if (b.client_id) perClient.set(b.client_id, (perClient.get(b.client_id) ?? 0) + 1);
  }
  const repeatClients = [...perClient.values()].filter((n) => n >= 2).length;

  // Monthly (last 12 months)
  const monthRows = lastMonths(12).map((key) => {
    const rev = sum(payments.filter((p) => p.paid_at.startsWith(key)).map(signedAmount));
    const exp = sum(expenses.filter((e) => e.spent_at.startsWith(key)).map((e) => Number(e.amount)));
    return {
      key,
      bookings: bookings.filter((b) => b.created_at.startsWith(key)).length,
      clients: clients.filter((c) => c.created_at.startsWith(key)).length,
      revenue: rev,
      expenses: exp,
      profit: roundMoney(rev - exp),
    };
  });
  const monthTotals = {
    bookings: monthRows.reduce((s, r) => s + r.bookings, 0),
    clients: monthRows.reduce((s, r) => s + r.clients, 0),
    revenue: sum(monthRows.map((r) => r.revenue)),
    expenses: sum(monthRows.map((r) => r.expenses)),
    profit: sum(monthRows.map((r) => r.profit)),
  };

  // Weekly (last 8 weeks, Monday start)
  const weekRows = lastWeeks(8).map((key) => {
    const rev = sum(payments.filter((p) => weekStart(p.paid_at) === key).map(signedAmount));
    const exp = sum(
      expenses.filter((e) => weekStart(e.spent_at) === key).map((e) => Number(e.amount))
    );
    return {
      key,
      bookings: bookings.filter((b) => weekStart(b.created_at) === key).length,
      revenue: rev,
      expenses: exp,
    };
  });

  const truncated = bRes.truncated || pRes.truncated || eRes.truncated || cRes.truncated;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold">Reports</h1>
        <p className="mt-1 text-sm text-muted">
          Built only from the bookings, payments and expenses you have recorded. Dates use UTC.
        </p>
      </div>

      <section aria-label="Overview" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Bookings received" value={bookings.length} />
        <Stat
          label="Approval rate"
          value={approvalRate === null ? "-" : `${approvalRate}%`}
          hint="Approved or later, of requests you reviewed"
        />
        <Stat label="Revenue recorded" value={formatMoney(revenue)} />
        <Stat label="Profit" value={formatMoney(roundMoney(revenue - expensesTotal))} hint="Revenue minus expenses" />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-medium">Booking conversion</h2>
        <Card className="p-5">
          <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
            <div>
              <dt className="text-xs text-muted">Awaiting review</dt>
              <dd className="text-xl font-semibold">{open}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Approved or later</dt>
              <dd className="text-xl font-semibold">{approvedPlus}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Rejected</dt>
              <dd className="text-xl font-semibold">{rejected}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Cancelled</dt>
              <dd className="text-xl font-semibold">{cancelled}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-muted">
            Visitor-to-booking conversion needs website analytics, which is not set up yet.
          </p>
        </Card>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-medium">Monthly summary (last 12 months)</h2>
        <TableCard min="min-w-[720px]">
          <thead className="border-b border-border text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className={th}>Month</th>
              <th className={th}>Bookings</th>
              <th className={th}>New clients</th>
              <th className={th}>Revenue</th>
              <th className={th}>Expenses</th>
              <th className={th}>Profit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {monthRows.map((r) => (
              <tr key={r.key}>
                <td className={td}>{monthLabel(r.key)}</td>
                <td className={td}>{r.bookings}</td>
                <td className={td}>{r.clients}</td>
                <td className={td}>{formatMoney(r.revenue)}</td>
                <td className={td}>{formatMoney(r.expenses)}</td>
                <td className={td}>{formatMoney(r.profit)}</td>
              </tr>
            ))}
            <tr className="bg-card-hover font-medium">
              <td className={td}>Total</td>
              <td className={td}>{monthTotals.bookings}</td>
              <td className={td}>{monthTotals.clients}</td>
              <td className={td}>{formatMoney(monthTotals.revenue)}</td>
              <td className={td}>{formatMoney(monthTotals.expenses)}</td>
              <td className={td}>{formatMoney(monthTotals.profit)}</td>
            </tr>
          </tbody>
        </TableCard>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-medium">Weekly summary (last 8 weeks)</h2>
        <TableCard min="min-w-[560px]">
          <thead className="border-b border-border text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className={th}>Week starting</th>
              <th className={th}>Bookings</th>
              <th className={th}>Revenue</th>
              <th className={th}>Expenses</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {weekRows.map((r) => (
              <tr key={r.key}>
                <td className={td}>{weekLabel(r.key)}</td>
                <td className={td}>{r.bookings}</td>
                <td className={td}>{formatMoney(r.revenue)}</td>
                <td className={td}>{formatMoney(r.expenses)}</td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-medium">Service popularity</h2>
        {serviceRows.length === 0 ? (
          <Card className="p-8 text-center text-sm text-muted">No bookings yet.</Card>
        ) : (
          <TableCard min="min-w-[640px]">
            <thead className="border-b border-border text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className={th}>Service</th>
                <th className={th}>Bookings</th>
                <th className={th}>Approved or later</th>
                <th className={th}>Value approved</th>
                <th className={th}>Revenue recorded</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {serviceRows.map(([name, s]) => (
                <tr key={name}>
                  <td className={td}>{name}</td>
                  <td className={td}>{s.bookings}</td>
                  <td className={td}>{s.approved}</td>
                  <td className={td}>{formatMoney(roundMoney(s.value))}</td>
                  <td className={td}>{formatMoney(roundMoney(s.revenue))}</td>
                </tr>
              ))}
            </tbody>
          </TableCard>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-medium">Client acquisition</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <Stat label="Total clients" value={clients.length} />
          <Stat label="Clients with bookings" value={perClient.size} />
          <Stat label="Repeat clients" value={repeatClients} hint="2 or more bookings" />
        </div>
        <p className="text-xs text-muted">New clients per month are in the monthly table above.</p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-medium">Export CSV</h2>
        <Card className="p-5">
          <form action="/admin/export" method="get" className="grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
            <select
              name="type"
              aria-label="What to export"
              defaultValue="bookings"
              className={`${fieldClass} [color-scheme:dark]`}
            >
              <option value="bookings">Bookings</option>
              <option value="payments">Payments</option>
              <option value="expenses">Expenses</option>
              <option value="clients">Clients</option>
            </select>
            <input
              type="date"
              name="from"
              aria-label="From date"
              className={`${fieldClass} [color-scheme:dark]`}
            />
            <input
              type="date"
              name="to"
              aria-label="To date"
              className={`${fieldClass} [color-scheme:dark]`}
            />
            <Button type="submit">Download CSV</Button>
          </form>
          <p className="mt-3 text-xs text-muted">
            Leave both dates empty to export everything. Dates filter by the date received
            (bookings, clients), the date paid (payments) or the date spent (expenses). Exports
            contain customers&apos; personal details, so store them safely.
          </p>
        </Card>
      </section>

      {truncated && (
        <p className="text-xs text-muted">Very large data sets are cut off at 20,000 rows per type.</p>
      )}
    </div>
  );
}