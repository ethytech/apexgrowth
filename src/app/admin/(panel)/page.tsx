import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { fetchAll } from "@/lib/fetch-all";
import {
  describeActivity,
  formatDateTimeUtc,
  formatMoney,
  formatShortDate,
} from "@/lib/admin";
import { netOf, roundMoney, signedAmount } from "@/lib/finance";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/admin/StatusBadge";

const TREND_DAYS = 14;
const BILLABLE = ["approved", "in_progress", "completed"];

type Row = {
  id: string;
  reference: string;
  customer_name: string;
  service_name: string;
  package_name: string;
  total_price: number;
  status: string;
  created_at: string;
};

type Pay = { booking_id: string | null; kind: string; amount: number };

type Log = {
  id: string;
  admin_email: string | null;
  action: string;
  entity_id: string | null;
  details: Record<string, string | number> | null;
  created_at: string;
};

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <Card className="flex flex-col gap-1 p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="text-3xl font-semibold">{value}</p>
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </Card>
  );
}

export default async function AdminOverview() {
  const supabase = await createClient();

  const [bookingsRes, paymentsRes, projectsRes, clientsRes, logsRes] = await Promise.all([
    fetchAll<Row>((a, b) =>
      supabase
        .from("bookings")
        .select(
          "id,reference,customer_name,service_name,package_name,total_price,status,created_at"
        )
        .order("created_at", { ascending: false })
        .order("id")
        .range(a, b)
    ),
    fetchAll<Pay>((a, b) =>
      supabase
        .from("payments")
        .select("booking_id,kind,amount")
        .order("created_at", { ascending: false })
        .order("id")
        .range(a, b)
    ),
    fetchAll<{ status: string }>((a, b) =>
      supabase.from("projects").select("status").order("id").range(a, b)
    ),
    supabase
      .from("clients")
      .select("id", { count: "exact", head: true })
      .eq("is_archived", false),
    supabase
      .from("activity_logs")
      .select("id,admin_email,action,entity_id,details,created_at")
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const failure = bookingsRes.error ?? paymentsRes.error ?? projectsRes.error;
  if (failure) {
    return (
      <Card className="p-6">
        <p role="alert" className="text-sm text-danger">
          {failure}
        </p>
      </Card>
    );
  }

  const rows = bookingsRes.rows;
  const payments = paymentsRes.rows;
  const projects = projectsRes.rows;
  const logs = (logsRes.data ?? []) as Log[];

  const countStatus = (s: string) => rows.filter((r) => r.status === s).length;
  const pending = countStatus("new") + countStatus("pending");
  const activeProjects = projects.filter((p) => p.status === "in_progress").length;
  const completedProjects = projects.filter((p) => p.status === "completed").length;

  const revenue = netOf(payments);

  const netByBooking = new Map<string, number>();
  for (const p of payments) {
    if (!p.booking_id) continue;
    netByBooking.set(p.booking_id, (netByBooking.get(p.booking_id) ?? 0) + signedAmount(p));
  }
  const outstanding = roundMoney(
    rows
      .filter((r) => BILLABLE.includes(r.status))
      .reduce(
        (sum, r) => sum + Math.max(0, Number(r.total_price) - (netByBooking.get(r.id) ?? 0)),
        0
      )
  );

  // Booking trend: last 14 days (UTC)
  const now = new Date();
  const days = Array.from({ length: TREND_DAYS }, (_, i) => {
    const d = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - (TREND_DAYS - 1 - i))
    );
    return d.toISOString().slice(0, 10);
  });
  const perDay = days.map((day) => ({
    day,
    n: rows.filter((r) => r.created_at.slice(0, 10) === day).length,
  }));
  const maxDay = Math.max(1, ...perDay.map((d) => d.n));
  const last14 = perDay.reduce((sum, d) => sum + d.n, 0);

  // Popular services
  const serviceCounts = new Map<string, number>();
  for (const r of rows) {
    serviceCounts.set(r.service_name, (serviceCounts.get(r.service_name) ?? 0) + 1);
  }
  const popular = [...serviceCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

  const recent = rows.slice(0, 5);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="mt-1 text-sm text-muted">A live summary of your business.</p>
      </div>

      <section aria-label="Key numbers" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Total bookings" value={rows.length} />
        <Stat label="Pending requests" value={pending} hint="New and pending" />
        <Stat label="Approved bookings" value={countStatus("approved")} />
        <Stat label="Total clients" value={clientsRes.count ?? 0} hint="Active clients" />
        <Stat label="Active projects" value={activeProjects} hint="In progress" />
        <Stat label="Completed projects" value={completedProjects} />
        <Stat label="Revenue recorded" value={formatMoney(revenue)} hint="Payments minus refunds" />
        <Stat label="Outstanding payments" value={formatMoney(outstanding)} hint="Approved work, not yet paid" />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card className="p-5">
          <div className="mb-5 flex items-baseline justify-between gap-4">
            <h2 className="font-medium">Booking trends</h2>
            <p className="text-xs text-muted">
              {last14} in the last {TREND_DAYS} days
            </p>
          </div>
          <div
            role="img"
            aria-label={`Bookings per day over the last ${TREND_DAYS} days. Total ${last14}.`}
            className="flex h-32 items-end gap-1.5"
          >
            {perDay.map(({ day, n }) => (
              <div
                key={day}
                title={`${day}: ${n} booking${n === 1 ? "" : "s"}`}
                className="flex h-full flex-1 items-end"
              >
                <div
                  className={n > 0 ? "w-full rounded-t bg-foreground" : "w-full rounded-t bg-border"}
                  style={{ height: n > 0 ? `${Math.max(8, (n / maxDay) * 100)}%` : "2px" }}
                />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-xs text-muted">
            <span>{formatShortDate(days[0])}</span>
            <span>{formatShortDate(days[days.length - 1])}</span>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-5 font-medium">Popular services</h2>
          {popular.length === 0 ? (
            <p className="text-sm text-muted">Nothing to show yet.</p>
          ) : (
            <ul className="flex flex-col gap-4">
              {popular.map(([name, n]) => (
                <li key={name} className="flex flex-col gap-1.5 text-sm">
                  <div className="flex justify-between gap-3">
                    <span>{name}</span>
                    <span className="text-muted">{n}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-border">
                    <div
                      className="h-full rounded-full bg-foreground"
                      style={{ width: `${(n / rows.length) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="font-medium">Recent bookings</h2>
            <Link href="/admin/bookings" className="text-sm text-muted hover:text-foreground">
              View all
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">
              No bookings yet. They appear here as soon as someone submits the booking form.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {recent.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/admin/bookings/${r.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm transition-colors hover:text-foreground"
                  >
                    <div className="min-w-0">
                      <p className="truncate">{r.customer_name}</p>
                      <p className="truncate text-xs text-muted">
                        {r.service_name} · {r.package_name} · {r.reference}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-muted">{formatMoney(Number(r.total_price))}</span>
                      <StatusBadge status={r.status} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 font-medium">Recent activity</h2>
          {logs.length === 0 ? (
            <p className="text-sm text-muted">No admin actions recorded yet.</p>
          ) : (
            <ul className="flex flex-col gap-4 text-sm">
              {logs.map((log) => (
                <li key={log.id}>
                  <p>{describeActivity(log.action, log.entity_id, log.details)}</p>
                  <p className="text-xs text-muted">
                    {log.admin_email ?? "Admin"} · {formatDateTimeUtc(log.created_at)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {bookingsRes.truncated && (
        <p className="text-xs text-muted">Figures use your latest 20,000 bookings.</p>
      )}
    </div>
  );
}