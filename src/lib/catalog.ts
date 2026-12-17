import type { SupabaseClient } from "@supabase/supabase-js";
import { usd } from "@/lib/format";
import type {
  BillingType,
  BookingCatalog,
  BookingPlan,
  CatalogService,
  CategoryId,
} from "@/types/booking";

type PackageRow = {
  slug: string;
  name: string;
  weekly_price: number | string | null;
  four_week_price: number | string | null;
  one_time_price: number | string | null;
  is_starting_price: boolean;
  features: string[] | null;
  is_recommended: boolean;
  sort_order: number;
  is_active: boolean;
};

type ServiceRow = {
  slug: string;
  category: string;
  name: string;
  summary: string | null;
  description: string | null;
  image_url: string | null;
  billing: string;
  terms: string[] | null;
  sort_order: number;
  packages: PackageRow[] | null;
};

const SELECT =
  "slug,category,name,summary,description,image_url,billing,terms,sort_order,packages(slug,name,weekly_price,four_week_price,one_time_price,is_starting_price,features,is_recommended,sort_order,is_active)";

const num = (value: number | string | null) =>
  value === null || value === undefined ? null : Number(value);

function toPlan(p: PackageRow, billing: BillingType): BookingPlan | null {
  const plan: BookingPlan = {
    id: p.slug,
    name: p.name,
    features: p.features ?? [],
    recommended: p.is_recommended,
  };

  if (billing === "weekly") {
    const weekly = num(p.weekly_price);
    const four = num(p.four_week_price);
    if (weekly === null || four === null) return null;
    plan.weekly = weekly;
    plan.fourWeeks = four;
  } else {
    const one = num(p.one_time_price);
    if (one === null) return null;
    plan.oneTime = one;
    plan.startsAt = p.is_starting_price;
  }

  return plan;
}

export function buildCatalog(rows: ServiceRow[]): BookingCatalog {
  const services: CatalogService[] = rows
    .filter((r) => r.category === "social" || r.category === "website")
    .map((r) => {
      const billing: BillingType = r.billing === "project" ? "project" : "weekly";
      const plans = (r.packages ?? [])
        .filter((p) => p.is_active)
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((p) => toPlan(p, billing))
        .filter((p): p is BookingPlan => p !== null);

      return {
        id: r.slug,
        name: r.name,
        summary: r.summary ?? "",
        description: r.description ?? "",
        imageUrl: r.image_url,
        category: r.category as CategoryId,
        billing,
        terms: r.terms ?? [],
        plans,
      };
    });

  return { services };
}

export async function loadCatalog(
  supabase: SupabaseClient
): Promise<{ catalog: BookingCatalog; error: string | null }> {
  const { data, error } = await supabase
    .from("services")
    .select(SELECT)
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) return { catalog: { services: [] }, error: error.message };

  return {
    catalog: buildCatalog((data ?? []) as unknown as ServiceRow[]),
    error: null,
  };
}

// The booking form only offers services that have at least one active package
export function bookableCatalog(catalog: BookingCatalog): BookingCatalog {
  return { services: catalog.services.filter((s) => s.plans.length > 0) };
}

export function fromPrice(service: CatalogService): string | null {
  if (service.plans.length === 0) return null;

  if (service.billing === "project") {
    const min = Math.min(...service.plans.map((p) => p.oneTime ?? Infinity));
    return Number.isFinite(min) ? `From ${usd(min)}` : null;
  }

  const min = Math.min(...service.plans.map((p) => p.weekly ?? Infinity));
  return Number.isFinite(min) ? `From ${usd(min)}/week` : null;
}