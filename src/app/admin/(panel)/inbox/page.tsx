import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { firstParam, formatDateTimeUtc, sanitizeSearch } from "@/lib/admin";
import { inquiryLabel, inquiryStatuses, inquiryStyles } from "@/lib/content-admin";
import { cn } from "@/lib/utils";
import { fieldClass } from "@/components/booking/Field";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { InquiryManager } from "@/components/admin/InquiryManager";

const PAGE_SIZE = 20;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type Row = {
  id: string;
  name: string;
  email: string;
  message: string;
  status: string;
  internal_notes: string | null;
  created_at: string;
};

export default async function InboxPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = sanitizeSearch((firstParam(sp.q) ?? "").slice(0, 60));
  const status = firstParam(sp.status) ?? "";
  const page = Math.max(1, Number.parseInt(firstParam(sp.page) ?? "1", 10) || 1);
  const validStatus = inquiryStatuses.some((s) => s.value === status);

  const supabase = await createClient();

  let query = supabase
    .from("inquiries")
    .select("id,name,email,message,status,internal_notes,created_at", { count: "exact" });

  query = validStatus ? query.eq("status", status) : query.neq("status", "archived");

  if (q) {
    const p = `%${q}%`;
    query = query.or(`name.ilike.${p},email.ilike.${p},message.ilike.${p}`);
  }

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  const rows = (data ?? []) as Row[];
  const total = count ?? 0;
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hasFilters = Boolean(q || validStatus);

  function href(targetPage: number) {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (validStatus) p.set("status", status);
    if (targetPage > 1) p.set("page", String(targetPage));
    const s = p.toString();
    return s ? `/admin/inbox?${s}` : "/admin/inbox";
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Inbox</h1>
        <p className="mt-1 text-sm text-muted">Messages sent through the Contact page.</p>
      </div>

      <Card className="p-4">
        <form method="get" className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search name, email or message"
            aria-label="Search messages"
            className={`${fieldClass} sm:w-72`}
          />
          <select
            name="status"
            defaultValue={validStatus ? status : ""}
            aria-label="Filter by status"
            className={`${fieldClass} sm:w-52 [color-scheme:dark]`}
          >
            <option value="">All except archived</option>
            {inquiryStatuses.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <Button type="submit" size="sm">
            Apply
          </Button>
          {hasFilters && (
            <Link href="/admin/inbox" className="text-sm text-muted hover:text-foreground">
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
            {hasFilters ? "No messages match your filters." : "No messages yet."}
          </p>
          <p className="mt-1 text-sm text-muted">
            Messages appear here when someone uses the Contact page.
          </p>
        </Card>
      ) : (
        <>
          <div className="flex flex-col gap-3">
            {rows.map((m) => (
              <details key={m.id} className="group rounded-2xl border border-border bg-card">
                <summary className="flex cursor-pointer list-none flex-wrap items-start justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
                  <div className="min-w-0">
                    <p className={cn("truncate", m.status === "new" && "font-semibold")}>
                      {m.name}{" "}
                      <span className="font-normal text-muted">· {m.email}</span>
                    </p>
                    <p className="mt-1 line-clamp-1 text-sm text-muted">{m.message}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 text-xs text-muted">
                    <span>{formatDateTimeUtc(m.created_at)}</span>
                    <span
                      className={cn(
                        "inline-flex rounded-full border px-2.5 py-0.5 font-medium",
                        inquiryStyles[m.status] ?? "border-border text-muted"
                      )}
                    >
                      {inquiryLabel(m.status)}
                    </span>
                  </div>
                </summary>
                <div className="flex flex-col gap-4 border-t border-border p-5">
                  <p className="whitespace-pre-wrap break-words text-sm">{m.message}</p>
                  <InquiryManager
                    id={m.id}
                    name={m.name}
                    email={m.email}
                    status={m.status}
                    notes={m.internal_notes ?? ""}
                  />
                </div>
              </details>
            ))}
          </div>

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