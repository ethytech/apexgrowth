import type { Metadata } from "next";
import { getPublicCatalog } from "@/lib/public-data";
import { PageHeader } from "@/components/ui/PageHeader";
import { CatalogUnavailable } from "@/components/sections/CatalogUnavailable";
import { FinalCta } from "@/components/sections/FinalCta";
import { ServiceBlock } from "@/components/sections/ServiceBlock";
import { MaintenancePlans } from "@/components/sections/WebsitePricing";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Website Development",
  description:
    "Modern, fast and responsive websites for your business, with clear one-time pricing in USD, plus monthly maintenance.",
};

export default async function WebsiteDevelopmentPage() {
  const { catalog, error } = await getPublicCatalog();
  if (error) console.error("Could not load services:", error);

  const services = catalog.services.filter((s) => s.category === "website");

  return (
    <>
      <PageHeader
        badge="Website Development"
        title="Websites Built to Convert."
        description="Modern, fast and responsive websites for your business. One-time project pricing in USD."
      />
      {error ? (
        <CatalogUnavailable />
      ) : services.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted">
          Website packages will be listed here soon.
        </p>
      ) : (
        services.map((s) => <ServiceBlock key={s.id} service={s} />)
      )}
      <MaintenancePlans />
      <FinalCta />
    </>
  );
}