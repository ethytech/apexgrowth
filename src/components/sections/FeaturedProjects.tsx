import Image from "next/image";
import { ArrowRight } from "lucide-react";
import type { PortfolioItem } from "@/types/content";
import { Reveal } from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function FeaturedProjects({ projects }: { projects: PortfolioItem[] }) {
  if (projects.length === 0) return null;

  return (
    <section className="py-16 sm:py-24">
      <Container className="flex flex-col gap-10">
        <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading badge="Our Work" title="Featured Projects" />
          <Button href="/portfolio" variant="ghost">
            View All Projects <ArrowRight className="h-4 w-4" />
          </Button>
        </Reveal>
        <Stagger className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {projects.map((p) => (
            <StaggerItem key={p.id}>
              <div className="group relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-card-hover via-card to-background p-4 transition-[transform,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-white/25">
                {p.imageUrl && (
                  <Image
                    src={p.imageUrl}
                    alt={`${p.title} preview`}
                    fill
                    sizes="(min-width: 1024px) 25vw, 50vw"
                    className="object-cover opacity-70 transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                <div className="relative">
                  <p className="text-base font-semibold sm:text-lg">{p.title}</p>
                  <p className="text-xs text-muted">
                    {[p.kind, p.projectType].filter(Boolean).join(" · ")}
                  </p>
                </div>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  );
}