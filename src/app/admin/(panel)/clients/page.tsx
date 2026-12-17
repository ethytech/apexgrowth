import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { firstParam, formatShortDate, sanitizeSearch } from "@/lib/admin";
import { cn } from "@/lib/utils";
import { fieldClass } from "@/components/booking/Field";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ClientForm } from "@/components/admin/ClientForm";

const PAGE_SIZE = 25;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type ClientRow = {
  id: string;
  full_name: string;
  email: string;
  instagram: string | null;
  business_name: string | null;
  is_archived: boolean;
  created_at: string;
};

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const q = sanitizeSearch((firstParam(sp.q) ?? "").slice(0, 60));
  const showArchived = firstParam(sp.archived) === "1";
  const page = Math.max(1, Number.parseInt(firstParam(sp.page) ?? "1", 10) || 1);

  const supabase = await createClient();

  let query = supabase
    .from("clients")
    .select("id,full_name,email,instagram,business_name,is_archived,created_at", {
      count: "exact",
    })
    .eq("is_archived", showArchived);

  if (q) {
    const p = `%${q}%`;
    query = query.or(
      `full_name.ilike.${p},email.ilike.${p},instagram.ilike.${p},business_name.ilike.${p}`
    );
  }

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  const rows = (data ?? []) as ClientRow[];
  const total = count ?? 0;
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const bookingCounts = new Map<string, number>();
  if (rows.length > 0) {
    const { data: bookingRows } = await supabase
      .from("bookings")
      .select("client_id")
      .in(
        "client_id",
        rows.map((r) => r.id)
      );
    for (const b of (bookingRows ?? []) as { client_id: string }[]) {
      bookingCounts.set(b.client_id, (bookingCounts.get(b.client_id) ?? 0) + 1);
    }
  }

  function href(targetPage: number, archived = showArchived) {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (archived) p.set("archived", "1");
    if (targetPage > 1) p.set("page", String(targetPage));
    const s = p.toString();
    return s ? `/admin/clients?${s}` : "/admin/clients";
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Clients</h1>
        <p className="mt-1 text-sm text-muted">
          Everyone who has booked with you, plus clients you add yourself.
        </p>
      </div>

      <Card className="p-0">
        <details className="group">
          <summary className="cursor-pointer list-none px-5 py-4 font-medium [&::-webkit-details-marker]:hidden">
            + Add a client
          </summary>
          <div className="border-t border-border p-5">
            <ClientForm />
          </div>
        </details>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-2">
          <Link
            href={href(1, false)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm",
              !showArchived
                ? "border-white/40 bg-card-hover"
                : "border-border text-muted hover:text-foreground"
            )}
          >
            Active
          </Link>
          <Link
            href={href(1, true)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm",
              showArchived
                ? "border-white/40 bg-card-hover"
                : "border-border text-muted hover:text-foreground"
            )}
          >
            Archived
          </Link>
        </div>

        <form method="get" className="ml-auto flex w-full gap-2 sm:w-auto">
          {showArchived && <input type="hidden" name="archived" value="1" />}
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search name, email, Instagram"
            aria-label="Search clients"
            className={`${fieldClass} sm:w-72`}
          />
          <Button type="submit" size="sm">
            Search
          </Button>
        </form>
      </div>

      {error ? (
        <Card className="p-6">
          <p role="alert" className="text-sm text-danger">
            {error.message}
          </p>
        </Card>
      ) : rows.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="font-medium">
            {q ? "No clients match your search." : showArchived ? "No archived clients." : "No clients yet."}
          </p>
          <p className="mt-1 text-sm text-muted">
            Clients appear here automatically when someone submits a booking.
          </p>
        </Card>
      ) : (
        <>
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-border text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">Client</th>
                    <th className="px-4 py-3 font-medium">Instagram</th>
                    <th className="px-4 py-3 font-medium">Email</th>
                    <th className="px-4 py-3 font-medium">Bookings</th>
                    <th className="px-4 py-3 font-medium">Added</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((c) => (
                    <tr key={c.id} className="transition-colors hover:bg-card-hover">
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/clients/${c.id}`}
                          className="underline-offset-4 hover:underline"
                        >
                          {c.full_name}
                        </Link>
                        {c.business_name && (
                          <p className="text-xs text-muted">{c.business_name}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-muted">
                        {c.instagram ? `@${c.instagram}` : "-"}
                      </td>
                      <td className="px-4 py-3 text-muted">{c.email}</td>
                      <td className="px-4 py-3">{bookingCounts.get(c.id) ?? 0}</td>
                      <td className="px-4 py-3 text-muted">{formatShortDate(c.created_at)}</td>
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