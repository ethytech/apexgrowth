import { usd } from "@/lib/format";
import { getSiteContent } from "@/lib/content";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { PlanCard } from "@/components/ui/PlanCard";
import { SectionHeading } from "@/components/ui/SectionHeading";

export async function MaintenancePlans() {
  const content = await getSiteContent();
  const plans = content.maintenance_plans;
  const limits = content.maintenance_limits;

  if (plans.length === 0) return null;

  return (
    <section id="maintenance" className="scroll-mt-24 border-t border-border py-12 sm:py-16">
      <Container className="flex flex-col gap-8">
        <SectionHeading
          title="Website Maintenance"
          description="Keep your website updated and running smoothly. Billed monthly."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((p) => (
            <PlanCard
              key={p.name}
              name={p.name}
              price={usd(p.monthly)}
              unit="/month"
              features={p.features}
              href="/contact"
              cta="Ask About This"
            />
          ))}
        </div>
        {limits.length > 0 && (
          <Card className="bg-surface">
            <p className="mb-3 text-sm font-medium">Maintenance limits</p>
            <ul className="flex flex-col gap-2 text-sm text-muted">
              {limits.map((t) => (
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