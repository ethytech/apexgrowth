import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { bookingStatuses, formatShortDate } from "@/lib/admin";
import { durationLabel, formatDate, formatTime } from "@/lib/booking";
import { usd } from "@/lib/format";
import type { DurationId } from "@/types/booking";
import { fieldClass } from "@/components/booking/Field";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/admin/StatusBadge";

const PAGE_SIZE = 20;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type Row = {
  id: string;
  reference: string;
  customer_name: string;
  customer_email: string;
  customer_instagram: string;
  service_name: string;
  package_name: string;
  duration: string;
  custom_weeks: number | null;
  total_price: number;
  status: string;
  payment_status: string;
  consultation_date: string;
  consultation_time: string;
  created_at: string;
};

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const q = (one(sp.q) ?? "").trim().slice(0, 60);
  const status = one(sp.status) ?? "";
  const service = one(sp.service) ?? "";
  const from = one(sp.from) ?? "";
  const to = one(sp.to) ?? "";
  const page = Math.max(1, Number.parseInt(one(sp.page) ?? "1", 10) || 1);

  const supabase = await createClient();

  const { data: serviceList } = await supabase
    .from("services")
    .select("name")
    .order("sort_order");

  let query = supabase
    .from("bookings")
    .select(
      "id,reference,customer_name,customer_email,customer_instagram,service_name,package_name,duration,custom_weeks,total_price,status,payment_status,consultation_date,consultation_time,created_at",
      { count: "exact" }
    );

  if (bookingStatuses.some((s) => s.value === status)) query = query.eq("status", status);
  if (service) query = query.eq("service_name", service);
  if (DATE_RE.test(from)) query = query.gte("consultation_date", from);
  if (DATE_RE.test(to)) query = query.lte("consultation_date", to);

  const safe = q.replace(/[^\p{L}\p{N}@._\- ]/gu, "").trim();
  if (safe) {
    const p = `%${safe}%`;
    query = query.or(
      `reference.ilike.${p},customer_name.ilike.${p},customer_email.ilike.${p},customer_instagram.ilike.${p},business_name.ilike.${p}`
    );
  }

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  const rows = (data ?? []) as Row[];
  const total = count ?? 0;
  const hasFilters = Boolean(q || status || service || from || to);
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function href(targetPage: number) {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (status) p.set("status", status);
    if (service) p.set("service", service);
    if (from) p.set("from", from);
    if (to) p.set("to", to);
    if (targetPage > 1) p.set("page", String(targetPage));
    const s = p.toString();
    return s ? `/admin/bookings?${s}` : "/admin/bookings";
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Bookings</h1>
        <p className="mt-1 text-sm text-muted">
          Review, approve and manage booking requests.
        </p>
      </div>

      <Card className="p-4 sm:p-5">
        <form method="get" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search name, email, Instagram, reference"
            aria-label="Search bookings"
            className={`${fieldClass} sm:col-span-2 lg:col-span-2`}
          />
          <select
            name="status"
            defaultValue={status}
            aria-label="Filter by status"
            className={`${fieldClass} [color-scheme:dark]`}
          >
            <option value="">All statuses</option>
            {bookingStatuses.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <select
            name="service"
            defaultValue={service}
            aria-label="Filter by service"
            className={`${fieldClass} [color-scheme:dark]`}
          >
            <option value="">All services</option>
            {(serviceList ?? []).map((s: { name: string }) => (
              <option key={s.name} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
          <input
            type="date"
            name="from"
            defaultValue={DATE_RE.test(from) ? from : ""}
            aria-label="Consultation from date"
            className={`${fieldClass} [color-scheme:dark]`}
          />
          <input
            type="date"
            name="to"
            defaultValue={DATE_RE.test(to) ? to : ""}
            aria-label="Consultation to date"
            className={`${fieldClass} [color-scheme:dark]`}
          />
          <div className="flex items-center gap-3 sm:col-span-2 lg:col-span-6">
            <Button type="submit" size="sm">
              Apply filters
            </Button>
            {hasFilters && (
              <Link href="/admin/bookings" className="text-sm text-muted hover:text-foreground">
                Clear filters
              </Link>
            )}
            <span className="ml-auto text-xs text-muted">
              Date filter applies to the consultation date.
            </span>
          </div>
        </form>
      </Card>

      {error ? (
        <Card className="p-6">
          <p role="alert" className="text-sm text-danger">
            {error.message}
          </p>
          <Link href="/admin/bookings" className="mt-3 inline-block text-sm underline">
            Back to all bookings
          </Link>
        </Card>
      ) : rows.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="font-medium">
            {hasFilters ? "No bookings match your filters." : "No bookings yet."}
          </p>
          <p className="mt-1 text-sm text-muted">
            {hasFilters
              ? "Try a different search or clear the filters."
              : "Requests appear here as soon as someone submits the booking form."}
          </p>
        </Card>
      ) : (
        <>
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] text-left text-sm">
                <thead className="border-b border-border text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">Reference</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Service</th>
                    <th className="px-4 py-3 font-medium">Total</th>
                    <th className="px-4 py-3 font-medium">Consultation</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Payment</th>
                    <th className="px-4 py-3 font-medium">Received</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((r) => (
                    <tr key={r.id} className="transition-colors hover:bg-card-hover">
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/bookings/${r.id}`}
                          className="font-mono text-xs underline-offset-4 hover:underline"
                        >
                          {r.reference}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <p>{r.customer_name}</p>
                        <p className="text-xs text-muted">@{r.customer_instagram}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p>{r.service_name}</p>
                        <p className="text-xs text-muted">
                          {r.package_name} ·{" "}
                          {durationLabel(r.duration as DurationId, r.custom_weeks ?? 0)}
                        </p>
                      </td>
                      <td className="px-4 py-3">{usd(r.total_price)}</td>
                      <td className="px-4 py-3">
                        <p>{formatDate(r.consultation_date)}</p>
                        <p className="text-xs text-muted">{formatTime(r.consultation_time)}</p>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={r.payment_status} kind="payment" />
                      </td>
                      <td className="px-4 py-3 text-muted">{formatShortDate(r.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="flex items-center justify-between gap-4 text-sm text-muted">
            <p>
              Showing {(page - 1) * PAGE_SIZE + 1} to {(page - 1) * PAGE_SIZE + rows.length} of{" "}
              {total}
            </p>
            <div className="flex items-center gap-2">
              {page > 1 && (
                <Link
                  href={href(page - 1)}
                  className="flex items-center gap-1 rounded-full border border-border px-3 py-1.5 hover:text-foreground"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Previous
                </Link>
              )}
              {page < lastPage && (
                <Link
                  href={href(page + 1)}
                  className="flex items-center gap-1 rounded-full border border-border px-3 py-1.5 hover:text-foreground"
                >
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}