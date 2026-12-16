import { usd } from "@/lib/format";
import { maintenanceLimits, maintenancePlans, websitePlans } from "@/data/pricing";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { PlanCard } from "@/components/ui/PlanCard";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function WebsitePlans() {
  return (
    <section id="website" className="scroll-mt-24 border-t border-border py-12 sm:py-16">
      <Container className="flex flex-col gap-8">
        <SectionHeading
          title="Website Development"
          description="One-time project pricing. No weekly subscription."
        />
        <div className="grid gap-4 lg:grid-cols-3">
          {websitePlans.map((p) => (
            <PlanCard
              key={p.id}
              name={p.name}
              price={`${usd(p.price)}${p.startsAt ? "+" : ""}`}
              note={p.startsAt ? "Starting price, one-time project" : "One-time project"}
              features={p.features}
              recommended={p.recommended}
              href={`/booking?service=website&plan=${p.id}`}
            />
          ))}
        </div>
        <p className="text-sm text-muted">
          Additional functionality is quoted separately. Domain, hosting and paid
          third-party costs are separate.
        </p>
      </Container>
    </section>
  );
}

export function MaintenancePlans() {
  return (
    <section id="maintenance" className="scroll-mt-24 border-t border-border py-12 sm:py-16">
      <Container className="flex flex-col gap-8">
        <SectionHeading
          title="Website Maintenance"
          description="Keep your website updated and running smoothly. Billed monthly."
        />
        <div className="grid gap-4 lg:grid-cols-3">
          {maintenancePlans.map((p) => (
            <PlanCard
              key={p.id}
              name={p.name}
              price={usd(p.monthly)}
              unit="/month"
              features={p.features}
              href="/contact"
              cta="Ask About This"
            />
          ))}
        </div>
        <Card className="bg-surface">
          <p className="mb-3 text-sm font-medium">Maintenance limits</p>
          <ul className="flex flex-col gap-2 text-sm text-muted">
            {maintenanceLimits.map((t) => (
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