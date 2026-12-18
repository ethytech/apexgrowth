import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  firstParam,
  formatShortDate,
  projectStatuses,
  related,
  sanitizeSearch,
  todayUtc,
} from "@/lib/admin";
import { getProjectOptions } from "@/lib/project-options";
import { cn } from "@/lib/utils";
import { fieldClass } from "@/components/booking/Field";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { StatusBadge } from "@/components/admin/StatusBadge";

const PAGE_SIZE = 20;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type ProjectRow = {
  id: string;
  title: string;
  status: string;
  progress: number;
  deadline: string | null;
  clients: { full_name: string } | { full_name: string }[] | null;
  services: { name: string } | { name: string }[] | null;
};

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const q = sanitizeSearch((firstParam(sp.q) ?? "").slice(0, 60));
  const status = firstParam(sp.status) ?? "";
  const page = Math.max(1, Number.parseInt(firstParam(sp.page) ?? "1", 10) || 1);

  const supabase = await createClient();

  let query = supabase
    .from("projects")
    .select("id,title,status,progress,deadline,clients(full_name),services(name)", {
      count: "exact",
    });

  if (projectStatuses.some((s) => s.value === status)) query = query.eq("status", status);
  if (q) query = query.ilike("title", `%${q}%`);

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  const rows = (data ?? []) as unknown as ProjectRow[];
  const total = count ?? 0;
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const today = todayUtc();
  const options = await getProjectOptions(supabase);

  function href(targetPage: number) {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (status) p.set("status", status);
    if (targetPage > 1) p.set("page", String(targetPage));
    const s = p.toString();
    return s ? `/admin/projects?${s}` : "/admin/projects";
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Projects</h1>
        <p className="mt-1 text-sm text-muted">
          Track the work you are doing for clients, with deadlines and progress.
        </p>
      </div>

      <Card className="p-0">
        <details className="group">
          <summary className="cursor-pointer list-none px-5 py-4 font-medium [&::-webkit-details-marker]:hidden">
            + Create a project
          </summary>
          <div className="border-t border-border p-5">
            <ProjectForm
              clients={options.clients}
              services={options.services}
              bookings={options.bookings}
            />
          </div>
        </details>
      </Card>

      <Card className="p-4">
        <form method="get" className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search project title"
            aria-label="Search projects"
            className={`${fieldClass} sm:w-72`}
          />
          <select
            name="status"
            defaultValue={status}
            aria-label="Filter by status"
            className={`${fieldClass} sm:w-48 [color-scheme:dark]`}
          >
            <option value="">All statuses</option>
            {projectStatuses.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <Button type="submit" size="sm">
            Apply
          </Button>
          {(q || status) && (
            <Link href="/admin/projects" className="text-sm text-muted hover:text-foreground">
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
            {q || status ? "No projects match your filters." : "No projects yet."}
          </p>
          <p className="mt-1 text-sm text-muted">
            Use &quot;Create a project&quot; above to add your first one.
          </p>
        </Card>
      ) : (
        <>
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="border-b border-border text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">Project</th>
                    <th className="px-4 py-3 font-medium">Client</th>
                    <th className="px-4 py-3 font-medium">Service</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Progress</th>
                    <th className="px-4 py-3 font-medium">Deadline</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((p) => {
                    const overdue =
                      p.deadline !== null &&
                      p.deadline < today &&
                      p.status !== "completed" &&
                      p.status !== "cancelled";
                    return (
                      <tr key={p.id} className="transition-colors hover:bg-card-hover">
                        <td className="px-4 py-3">
                          <Link
                            href={`/admin/projects/${p.id}`}
                            className="underline-offset-4 hover:underline"
                          >
                            {p.title}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-muted">
                          {related(p.clients)?.full_name ?? "-"}
                        </td>
                        <td className="px-4 py-3 text-muted">
                          {related(p.services)?.name ?? "-"}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={p.status} kind="project" />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-border">
                              <div
                                className="h-full rounded-full bg-foreground"
                                style={{ width: `${p.progress}%` }}
                              />
                            </div>
                            <span className="text-xs text-muted">{p.progress}%</span>
                          </div>
                        </td>
                        <td className={cn("px-4 py-3", overdue ? "text-danger" : "text-muted")}>
                          {p.deadline ? formatShortDate(p.deadline) : "-"}
                          {overdue && <span className="ml-2 text-xs">Overdue</span>}
                        </td>
                      </tr>
                    );
                  })}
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