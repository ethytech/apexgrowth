import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { usd } from "@/lib/format";
import { categoryLabel } from "@/lib/services-admin";
import { Card } from "@/components/ui/Card";
import { ReorderButtons } from "@/components/admin/ReorderButtons";
import { ServiceCreateForm } from "@/components/admin/ServiceCreateForm";

type PackageRef = {
  id: string;
  is_active: boolean;
  weekly_price: number | string | null;
  one_time_price: number | string | null;
};

type Row = {
  id: string;
  name: string;
  slug: string;
  category: string;
  billing: string;
  is_active: boolean;
  sort_order: number;
  packages: PackageRef[] | null;
};

function fromText(r: Row) {
  const prices = (r.packages ?? [])
    .filter((p) => p.is_active)
    .map((p) => (r.billing === "weekly" ? p.weekly_price : p.one_time_price))
    .filter((v): v is number | string => v !== null)
    .map(Number);

  if (prices.length === 0) return "-";
  const min = Math.min(...prices);
  return r.billing === "weekly" ? `From ${usd(min)}/week` : `From ${usd(min)}`;
}

export default async function ServicesAdminPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("services")
    .select("id,name,slug,category,billing,is_active,sort_order,packages(id,is_active,weekly_price,one_time_price)")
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

  const rows = (data ?? []) as unknown as Row[];
  const ids = rows.map((r) => r.id);
  const nextSort = rows.reduce((max, r) => Math.max(max, r.sort_order), 0) + 1;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Services and packages</h1>
        <p className="mt-1 text-sm text-muted">
          Changes here update your website, pricing pages and booking form right away.
        </p>
      </div>

      <Card className="p-0">
        <details className="group">
          <summary className="cursor-pointer list-none px-5 py-4 font-medium [&::-webkit-details-marker]:hidden">
            + Add a service
          </summary>
          <div className="border-t border-border p-5">
            <ServiceCreateForm nextSort={nextSort} />
          </div>
        </details>
      </Card>

      {rows.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="font-medium">No services yet.</p>
          <p className="mt-1 text-sm text-muted">Use &quot;Add a service&quot; above to create your first one.</p>
        </Card>
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-border text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="w-16 px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Service</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Packages</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((r, i) => {
                  const list = r.packages ?? [];
                  const activeCount = list.filter((p) => p.is_active).length;
                  return (
                    <tr key={r.id} className="transition-colors hover:bg-card-hover">
                      <td className="px-4 py-3">
                        <ReorderButtons ids={ids} index={i} kind="services" />
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/services/${r.id}`}
                          className="underline-offset-4 hover:underline"
                        >
                          {r.name}
                        </Link>
                        <p className="font-mono text-xs text-muted">{r.slug}</p>
                      </td>
                      <td className="px-4 py-3 text-muted">{categoryLabel(r.category)}</td>
                      <td className="px-4 py-3">
                        {activeCount} active
                        <span className="text-muted"> of {list.length}</span>
                      </td>
                      <td className="px-4 py-3 text-muted">{fromText(r)}</td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            r.is_active
                              ? "rounded-full border border-success/40 bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success"
                              : "rounded-full border border-border bg-card px-2.5 py-0.5 text-xs font-medium text-muted"
                          }
                        >
                          {r.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}