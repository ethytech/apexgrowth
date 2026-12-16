import type { Metadata } from "next";
import Image from "next/image";
import { projects } from "@/data/portfolio";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { FinalCta } from "@/components/sections/FinalCta";

export const metadata: Metadata = {
  title: "Portfolio",
  description: "A selection of website and brand projects by Apexgrowth.",
};

export default function PortfolioPage() {
  return (
    <>
      <PageHeader
        badge="Our Work"
        title="Featured Projects"
        description="Website and brand projects. Each one is labeled so you know exactly what you are looking at."
      />

      <section className="py-16 sm:py-24">
        <Container>
          {projects.length === 0 ? (
            <p className="text-center text-muted">
              Projects will appear here soon.
            </p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p) => (
                <article
                  key={p.slug}
                  className="group overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-white/25"
                >
                  <div className="relative aspect-[4/3] bg-gradient-to-br from-card-hover via-card to-background">
                    {p.image ? (
                      <Image
                        src={p.image}
                        alt={`${p.title} website preview`}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-end p-5">
                        <span className="text-3xl font-semibold text-white/15">
                          {p.title}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="text-lg font-medium">{p.title}</h2>
                      <span className="shrink-0 rounded-full border border-border px-2.5 py-0.5 text-xs text-muted">
                        {p.type}
                      </span>
                    </div>
                    <p className="text-sm">{p.kind}</p>
                    <p className="text-sm text-muted">{p.description}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </Container>
      </section>

      <FinalCta />
    </>
  );
}