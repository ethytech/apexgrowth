import type { Metadata } from "next";
import { getPublicCatalog } from "@/lib/public-data";
import { PageHeader } from "@/components/ui/PageHeader";
import { CatalogUnavailable } from "@/components/sections/CatalogUnavailable";
import { FinalCta } from "@/components/sections/FinalCta";
import { ServiceBlock } from "@/components/sections/ServiceBlock";
import { MaintenancePlans } from "@/components/sections/WebsitePricing";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple, transparent pricing for social media services and website development. All prices in USD.",
};

export default async function PricingPage() {
  const { catalog, error } = await getPublicCatalog();
  if (error) console.error("Could not load services:", error);

  return (
    <>
      <PageHeader
        badge="Pricing"
        title="Simple. Transparent. Affordable."
        description="Choose the perfect plan for your needs. All prices are in USD."
      />
      {error ? (
        <CatalogUnavailable />
      ) : catalog.services.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted">Plans will be listed here soon.</p>
      ) : (
        catalog.services.map((s) => <ServiceBlock key={s.id} service={s} />)
      )}
      <MaintenancePlans />
      <FinalCta />
    </>
  );
}