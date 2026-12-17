import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/admin";
import { usd } from "@/lib/format";
import { categoryLabel, publicPath } from "@/lib/services-admin";
import { Card } from "@/components/ui/Card";
import { PackageEditor } from "@/components/admin/PackageEditor";
import { ReorderButtons } from "@/components/admin/ReorderButtons";
import { ServiceDangerZone } from "@/components/admin/ServiceDangerZone";
import { ServiceForm } from "@/components/admin/ServiceForm";

type PkgRow = {
  id: string;
  slug: string;
  name: string;
  weekly_price: number | string | null;
  four_week_price: number | string | null;
  one_time_price: number | string | null;
  is_starting_price: boolean;
  features: string[] | null;
  is_recommended: boolean;
  is_active: boolean;
  sort_order: number;
};

const text = (v: number | string | null) => (v === null ? "" : String(Number(v)));

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const supabase = await createClient();

  const { data: service, error } = await supabase
    .from("services")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <Card className="p-6">
        <p role="alert" className="text-sm text-danger">
          {error.message}
        </p>
      </Card>
    );
  }
  if (!service) notFound();

  const [pkgRes, bookingsRes, projectsRes] = await Promise.all([
    supabase
      .from("packages")
      .select("*")
      .eq("service_id", id)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase.from("bookings").select("id", { count: "exact", head: true }).eq("service_id", id),
    supabase.from("projects").select("id", { count: "exact", head: true }).eq("service_id", id),
  ]);

  const packages = (pkgRes.data ?? []) as PkgRow[];
  const ids = packages.map((p) => p.id);
  const billing = service.billing === "project" ? "project" : "weekly";
  const nextSort = packages.reduce((max, p) => Math.max(max, p.sort_order), 0) + 1;
  const activeCount = packages.filter((p) => p.is_active).length;

  function priceText(p: PkgRow) {
    if (billing === "weekly") {
      return `${usd(Number(p.weekly_price ?? 0))}/week · ${usd(Number(p.four_week_price ?? 0))} per 4 weeks`;
    }
    return `${p.is_starting_price ? "From " : ""}${usd(Number(p.one_time_price ?? 0))}`;
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <Link
          href="/admin/services"
          className="flex w-fit items-center gap-2 text-sm text-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> All services
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">{service.name}</h1>
            <p className="mt-1 text-sm text-muted">
              {categoryLabel(service.category)} · <span className="font-mono">{service.slug}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={
                service.is_active
                  ? "rounded-full border border-success/40 bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success"
                  : "rounded-full border border-border bg-card px-2.5 py-0.5 text-xs font-medium text-muted"
              }
            >
              {service.is_active ? "Active" : "Inactive"}
            </span>
            <a
              href={publicPath(service.category, service.slug)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm underline underline-offset-4"
            >
              View on website
            </a>
          </div>
        </div>

        {service.is_active && activeCount === 0 && (
          <p className="rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm text-warning">
            This service is active but has no active packages, so customers cannot book it yet.
          </p>
        )}
      </div>

      <Card className="p-5 sm:p-6">
        <h2 className="mb-5 font-medium">Service details</h2>
        <ServiceForm
          service={{
            id: service.id,
            slug: service.slug,
            name: service.name,
            category: service.category,
            summary: service.summary ?? "",
            description: service.description ?? "",
            terms: (service.terms ?? []).join("\n"),
            active: service.is_active,
            imageUrl: service.image_url ?? null,
            imagePath: service.image_path ?? null,
            packageCount: packages.length,
          }}
        />
      </Card>

      <section className="flex flex-col gap-4">
        <div>
          <h2 className="text-lg font-semibold">Packages</h2>
          <p className="mt-1 text-sm text-muted">
            Open a package to change its price, what is included, or to switch it off. Use the
            arrows to change the order customers see.
          </p>
        </div>

        {packages.length === 0 ? (
          <Card className="p-8 text-center text-sm text-muted">
            No packages yet. Add the first one below.
          </Card>
        ) : (
          <div className="flex flex-col gap-3">
            {packages.map((p, i) => (
              <div key={p.id} className="flex items-start gap-2">
                <details className="group min-w-0 flex-1 rounded-2xl border border-border bg-card">
                  <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
                    <span className="font-medium">{p.name}</span>
                    <span className="flex flex-wrap items-center gap-2 text-sm text-muted">
                      {priceText(p)}
                      {p.is_recommended && (
                        <span className="rounded-full bg-foreground px-2 py-0.5 text-[10px] font-medium text-background">
                          Recommended
                        </span>
                      )}
                      {!p.is_active && (
                        <span className="rounded-full border border-border px-2 py-0.5 text-[10px]">
                          Inactive
                        </span>
                      )}
                    </span>
                  </summary>
                  <div className="border-t border-border p-5">
                    <PackageEditor
                      serviceId={service.id}
                      billing={billing}
                      nextSort={nextSort}
                      pkg={{
                        id: p.id,
                        slug: p.slug,
                        name: p.name,
                        weekly: text(p.weekly_price),
                        fourWeeks: text(p.four_week_price),
                        oneTime: text(p.one_time_price),
                        startsAt: p.is_starting_price,
                        recommended: p.is_recommended,
                        active: p.is_active,
                        features: (p.features ?? []).join("\n"),
                      }}
                    />
                  </div>
                </details>
                <ReorderButtons ids={ids} index={i} kind="packages" serviceId={service.id} />
              </div>
            ))}
          </div>
        )}

        <Card className="p-0">
          <details className="group">
            <summary className="cursor-pointer list-none px-5 py-4 font-medium [&::-webkit-details-marker]:hidden">
              + Add a package
            </summary>
            <div className="border-t border-border p-5">
              <PackageEditor serviceId={service.id} billing={billing} nextSort={nextSort} />
            </div>
          </details>
        </Card>
      </section>

      <Card className="p-5 sm:p-6">
        <h2 className="mb-4 font-medium">Delete service</h2>
        <ServiceDangerZone
          id={service.id}
          name={service.name}
          imagePath={service.image_path ?? null}
          bookingCount={bookingsRes.count ?? 0}
          projectCount={projectsRes.count ?? 0}
        />
      </Card>
    </div>
  );
}