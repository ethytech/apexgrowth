import { ArrowRight } from "lucide-react";
import { featuredProjects } from "@/data/home";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function FeaturedProjects() {
  return (
    <section className="py-16 sm:py-24">
      <Container className="flex flex-col gap-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading badge="Our Work" title="Featured Projects" />
          <Button href="/portfolio" variant="ghost">
            View All Projects <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {featuredProjects.map((p) => (
            <div
              key={p.title}
              className="group relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-card-hover via-card to-background p-4 transition-all duration-300 hover:-translate-y-1 hover:border-white/25"
            >
              <p className="text-base font-semibold sm:text-lg">{p.title}</p>
              <p className="text-xs text-muted">{p.kind}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}