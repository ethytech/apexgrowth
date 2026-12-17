import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Code, Share2 } from "lucide-react";
import { fromPrice } from "@/lib/catalog";
import { getPublicCatalog } from "@/lib/public-data";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { CatalogUnavailable } from "@/components/sections/CatalogUnavailable";
import { FinalCta } from "@/components/sections/FinalCta";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Social media services and website development to help your business grow online.",
};

const groups = [
  {
    id: "social",
    title: "Social Media Services",
    text: "Creative content and consistent activity for your social channels.",
    href: "/services/social-media",
    icon: Share2,
    cta: "Explore social media services",
  },
  {
    id: "website",
    title: "Website Development",
    text: "Modern, fast and responsive websites, from simple to fully custom.",
    href: "/services/website-development",
    icon: Code,
    cta: "Explore website development",
  },
];

export default async function ServicesPage() {
  const { catalog, error } = await getPublicCatalog();
  if (error) console.error("Could not load services:", error);

  const visible = groups
    .map((g) => ({ ...g, items: catalog.services.filter((s) => s.category === g.id) }))
    .filter((g) => g.items.length > 0);

  return (
    <>
      <PageHeader
        badge="Our Services"
        title="Everything You Need to Grow Online."
        description="Two divisions, one goal: a stronger digital presence for your business."
      />

      {error ? (
        <CatalogUnavailable />
      ) : (
        <section className="py-16 sm:py-24">
          <Container className="grid gap-6 lg:grid-cols-2">
            {visible.map((g) => {
              const Icon = g.icon;
              return (
                <Link key={g.id} href={g.href} className="group">
                  <Card hover className="flex h-full flex-col gap-6">
                    <Icon className="h-7 w-7" />
                    <div>
                      <h2 className="text-2xl font-semibold">{g.title}</h2>
                      <p className="mt-2 text-sm text-muted">{g.text}</p>
                    </div>
                    <ul className="flex flex-col divide-y divide-border text-sm">
                      {g.items.map((s) => (
                        <li key={s.id} className="flex items-center justify-between py-3">
                          <span>{s.name}</span>
                          <span className="text-muted">{fromPrice(s) ?? ""}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-auto flex items-center gap-2 text-sm">
                      {g.cta}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </p>
                  </Card>
                </Link>
              );
            })}
          </Container>
        </section>
      )}

      <FinalCta />
    </>
  );
}