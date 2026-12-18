import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";
import { PortfolioForm } from "@/components/admin/PortfolioForm";
import { ReorderButtons } from "@/components/admin/ReorderButtons";

type Row = {
  id: string;
  slug: string;
  title: string;
  kind: string | null;
  project_type: string;
  is_published: boolean;
  image_url: string | null;
  sort_order: number;
};

export default async function PortfolioAdminPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("portfolio")
    .select("id,slug,title,kind,project_type,is_published,image_url,sort_order")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    return (
      <Card className="p-6">
        <p role="alert" className="text-sm text-danger">
          {error.message}
        </p>
      </Card>
    );
  }

  const rows = (data ?? []) as Row[];
  const ids = rows.map((r) => r.id);
  const nextSort = rows.reduce((max, r) => Math.max(max, r.sort_order), 0) + 1;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Portfolio</h1>
        <p className="mt-1 text-sm text-muted">
          Projects you show on the website. Only published projects are visible to visitors.
        </p>
      </div>

      <Card className="p-0">
        <details className="group">
          <summary className="cursor-pointer list-none px-5 py-4 font-medium [&::-webkit-details-marker]:hidden">
            + Add a project
          </summary>
          <div className="border-t border-border p-5">
            <PortfolioForm nextSort={nextSort} />
          </div>
        </details>
      </Card>

      {rows.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="font-medium">No projects yet.</p>
          <p className="mt-1 text-sm text-muted">Use &quot;Add a project&quot; above to create your first one.</p>
        </Card>
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-border text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="w-16 px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Image</th>
                  <th className="px-4 py-3 font-medium">Project</th>
                  <th className="px-4 py-3 font-medium">Label</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((r, i) => (
                  <tr key={r.id} className="transition-colors hover:bg-card-hover">
                    <td className="px-4 py-3">
                      <ReorderButtons ids={ids} index={i} kind="portfolio" />
                    </td>
                    <td className="px-4 py-3">
                      {r.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={r.image_url}
                          alt=""
                          className="h-12 w-20 rounded-lg border border-border object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-20 items-center justify-center rounded-lg border border-dashed border-border text-[10px] text-muted">
                          No image
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/portfolio/${r.id}`}
                        className="underline-offset-4 hover:underline"
                      >
                        {r.title}
                      </Link>
                      {r.kind && <p className="text-xs text-muted">{r.kind}</p>}
                    </td>
                    <td className="px-4 py-3 text-muted">{r.project_type}</td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          r.is_published
                            ? "rounded-full border border-success/40 bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success"
                            : "rounded-full border border-border bg-card px-2.5 py-0.5 text-xs font-medium text-muted"
                        }
                      >
                        {r.is_published ? "Published" : "Hidden"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}