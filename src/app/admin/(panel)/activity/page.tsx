import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  describeActivity,
  firstParam,
  formatDateTimeUtc,
  isDateString,
} from "@/lib/admin";
import { fieldClass } from "@/components/booking/Field";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const PAGE_SIZE = 50;

const TYPES: [string, string][] = [
  ["booking", "Bookings"],
  ["payment", "Payments"],
  ["project", "Projects"],
  ["service", "Services"],
  ["package", "Packages"],
  ["portfolio", "Portfolio"],
  ["testimonials", "Testimonials"],
  ["faqs", "FAQs"],
  ["expenses", "Expenses"],
  ["clients", "Clients"],
  ["inquiries", "Messages"],
  ["settings", "Website text"],
  ["export", "Exports"],
];

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type Log = {
  id: string;
  admin_email: string | null;
  action: string;
  entity_id: string | null;
  details: Record<string, string | number> | null;
  created_at: string;
};

export default async function ActivityPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const type = firstParam(sp.type) ?? "";
  const fromRaw = firstParam(sp.from) ?? "";
  const toRaw = firstParam(sp.to) ?? "";
  const from = isDateString(fromRaw) ? fromRaw : "";
  const to = isDateString(toRaw) ? toRaw : "";
  const page = Math.max(1, Number.parseInt(firstParam(sp.page) ?? "1", 10) || 1);
  const validType = TYPES.some(([value]) => value === type);

  const supabase = await createClient();

  let query = supabase
    .from("activity_logs")
    .select("id,admin_email,action,entity_id,details,created_at", { count: "exact" });

  if (validType) query = query.eq("entity_type", type);
  if (from) query = query.gte("created_at", from);
  if (to) query = query.lte("created_at", `${to}T23:59:59.999Z`);

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  const rows = (data ?? []) as Log[];
  const total = count ?? 0;
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hasFilters = Boolean(validType || from || to);

  function href(targetPage: number) {
    const p = new URLSearchParams();
    if (validType) p.set("type", type);
    if (from) p.set("from", from);
    if (to) p.set("to", to);
    if (targetPage > 1) p.set("page", String(targetPage));
    const s = p.toString();
    return s ? `/admin/activity?${s}` : "/admin/activity";
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Activity</h1>
        <p className="mt-1 text-sm text-muted">
          Important changes made in the dashboard, with who made them and when. Times are UTC.
        </p>
      </div>

      <Card className="p-4">
        <form method="get" className="flex flex-wrap items-center gap-3">
          <select
            name="type"
            defaultValue={validType ? type : ""}
            aria-label="Filter by area"
            className={`${fieldClass} sm:w-52 [color-scheme:dark]`}
          >
            <option value="">All areas</option>
            {TYPES.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <input
            type="date"
            name="from"
            defaultValue={from}
            aria-label="From date"
            className={`${fieldClass} sm:w-44 [color-scheme:dark]`}
          />
          <input
            type="date"
            name="to"
            defaultValue={to}
            aria-label="To date"
            className={`${fieldClass} sm:w-44 [color-scheme:dark]`}
          />
          <Button type="submit" size="sm">
            Apply
          </Button>
          {hasFilters && (
            <Link href="/admin/activity" className="text-sm text-muted hover:text-foreground">
              Clear filters
            </Link>
          )}
        </form>
      </Card>

      {error ? (
        <Card className="p-6">
          <p role="alert" className="text-sm text-danger">
            {error.message}
          </p>
        </Card>
      ) : rows.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="font-medium">
            {hasFilters ? "No activity matches your filters." : "No activity yet."}
          </p>
          <p className="mt-1 text-sm text-muted">
            Changes you make in the dashboard are recorded here.
          </p>
        </Card>
      ) : (
        <>
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-border text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">When</th>
                    <th className="px-4 py-3 font-medium">Admin</th>
                    <th className="px-4 py-3 font-medium">What happened</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((log) => (
                    <tr key={log.id} className="transition-colors hover:bg-card-hover">
                      <td className="whitespace-nowrap px-4 py-3 text-muted">
                        {formatDateTimeUtc(log.created_at)}
                      </td>
                      <td className="px-4 py-3 text-muted">{log.admin_email ?? "Admin"}</td>
                      <td className="px-4 py-3">
                        {describeActivity(log.action, log.entity_id, log.details)}
                      </td>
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