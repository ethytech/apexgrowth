import type { Metadata } from "next";
import Link from "next/link";
import { getPublicCatalog } from "@/lib/public-data";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { CatalogUnavailable } from "@/components/sections/CatalogUnavailable";
import { FinalCta } from "@/components/sections/FinalCta";
import { ServiceBlock } from "@/components/sections/ServiceBlock";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Social Media Services",
  description:
    "Video editing, social media engagement and social media management with clear weekly pricing.",
};

export default async function SocialMediaPage() {
  const { catalog, error } = await getPublicCatalog();
  if (error) console.error("Could not load services:", error);

  const services = catalog.services.filter((s) => s.category === "social");

  return (
    <>
      <PageHeader
        badge="Social Media Services"
        title="Content and Community, Handled."
        description="Video editing, manual engagement and full account management. All prices in USD."
      />

      {error ? (
        <CatalogUnavailable />
      ) : services.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted">
          Social media services will be listed here soon.
        </p>
      ) : (
        <>
          <Container className="flex flex-wrap justify-center gap-2 py-6">
            {services.map((s) => (
              <Link
                key={s.id}
                href={`#${s.id}`}
                className="rounded-full border border-border bg-card px-4 py-2 text-sm text-muted transition-colors hover:text-foreground"
              >
                {s.name}
              </Link>
            ))}
          </Container>
          {services.map((s) => (
            <ServiceBlock key={s.id} service={s} />
          ))}
        </>
      )}

      <FinalCta />
    </>
  );
}