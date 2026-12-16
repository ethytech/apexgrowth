import { usd } from "@/lib/format";
import type { SocialService } from "@/data/pricing";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { PlanCard } from "@/components/ui/PlanCard";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function ServiceBlock({ service }: { service: SocialService }) {
  return (
    <section id={service.id} className="scroll-mt-24 border-t border-border py-12 sm:py-16">
      <Container className="flex flex-col gap-8">
        <SectionHeading title={service.name} description={service.summary} />
        <div className="grid gap-4 lg:grid-cols-3">
          {service.plans.map((plan) => (
            <PlanCard
              key={plan.id}
              name={plan.name}
              price={usd(plan.weekly)}
              unit="/week"
              note={`or ${usd(plan.fourWeeks)} for 4 weeks`}
              features={plan.features}
              recommended={plan.recommended}
              href={`/booking?service=${service.id}&plan=${plan.id}`}
            />
          ))}
        </div>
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
      </Container>
    </section>
  );
}