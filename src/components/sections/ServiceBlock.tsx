import Image from "next/image";
import { usd } from "@/lib/format";
import type { CatalogService } from "@/types/booking";
import { Reveal } from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { PlanCard } from "@/components/ui/PlanCard";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function ServiceBlock({ service }: { service: CatalogService }) {
  const weekly = service.billing === "weekly";

  return (
    <section id={service.id} className="scroll-mt-24 border-t border-border py-12 sm:py-16">
      <Container className="flex flex-col gap-8">
        <Reveal>
          <SectionHeading title={service.name} description={service.summary || undefined} />
        </Reveal>

        {service.description && (
          <p className="max-w-3xl whitespace-pre-line text-sm text-muted">
            {service.description}
          </p>
        )}

        {service.imageUrl && (
          <div className="relative aspect-[16/6] overflow-hidden rounded-2xl border border-border">
            <Image
              src={service.imageUrl}
              alt={service.name}
              fill
              sizes="(min-width: 1280px) 1152px, 100vw"
              className="object-cover"
            />
          </div>
        )}

        {service.plans.length === 0 ? (
          <Card className="p-8 text-center text-sm text-muted">
            Packages for this service are coming soon.
          </Card>
        ) : (
          <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {service.plans.map((plan) => (
              <StaggerItem key={plan.id} className="h-full">
                <PlanCard
                  name={plan.name}
                  price={
                    weekly
                      ? usd(plan.weekly ?? 0)
                      : `${usd(plan.oneTime ?? 0)}${plan.startsAt ? "+" : ""}`
                  }
                  unit={weekly ? "/week" : undefined}
                  note={
                    weekly
                      ? `or ${usd(plan.fourWeeks ?? 0)} for 4 weeks`
                      : plan.startsAt
                        ? "Starting price, one-time project"
                        : "One-time project"
                  }
                  features={plan.features}
                  recommended={plan.recommended}
                  href={`/booking?service=${service.id}&plan=${plan.id}`}
                />
              </StaggerItem>
            ))}
          </Stagger>
        )}

        {service.terms.length > 0 && (
          <Card className="bg-surface">
            <p className="mb-3 text-sm font-medium">Good to know</p>
            <ul className="flex flex-col gap-2 text-sm text-muted">
              {service.terms.map((t) => (
                <li key={t} className="flex gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-muted" />
                  {t}
                </li>
              ))}
            </ul>
          </Card>
        )}
      </Container>
    </section>
  );
}