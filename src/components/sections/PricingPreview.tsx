import { ArrowRight, Check } from "lucide-react";
import { usd } from "@/lib/format";
import type { CatalogService } from "@/types/booking";
import { Reveal } from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function PricingPreview({ services }: { services: CatalogService[] }) {
  const cards = services
    .flatMap((service) => {
      const plan = service.plans[0];
      return plan ? [{ service, plan }] : [];
    })
    .slice(0, 4);

  if (cards.length === 0) return null;

  return (
    <section className="border-y border-border bg-surface py-16 sm:py-24">
      <Container className="flex flex-col gap-10">
        <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            badge="Pricing"
            title="Simple. Transparent. Affordable."
            description="Our starting plans. All prices in USD."
          />
          <Button href="/pricing" variant="ghost">
            View All Plans <ArrowRight className="h-4 w-4" />
          </Button>
        </Reveal>
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ service, plan }) => {
            const weekly = service.billing === "weekly";
            return (
              <StaggerItem key={service.id} className="h-full">
                <Card hover className="flex h-full flex-col gap-4">
                  <div>
                    <p className="text-sm text-muted">{service.name}</p>
                    <p className="font-medium">{plan.name}</p>
                  </div>
                  <p className="text-4xl font-semibold">
                    {usd(weekly ? (plan.weekly ?? 0) : (plan.oneTime ?? 0))}
                    <span className="text-sm font-normal text-muted">
                      {weekly ? "/week" : plan.startsAt ? "+" : ""}
                    </span>
                  </p>
                  <ul className="flex flex-1 flex-col gap-2 text-sm text-muted">
                    {plan.features.slice(0, 3).map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Button
                    href={`/booking?service=${service.id}&plan=${plan.id}`}
                    variant="secondary"
                    className="w-full"
                  >
                    Book Now <ArrowRight className="h-4 w-4" />
                  </Button>
                </Card>
              </StaggerItem>
            );
          })}
        </Stagger>
      </Container>
    </section>
  );
}