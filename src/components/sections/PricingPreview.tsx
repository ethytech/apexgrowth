import { ArrowRight, Check } from "lucide-react";
import { pricingPreview } from "@/data/home";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function PricingPreview() {
  return (
    <section className="border-y border-border bg-surface py-16 sm:py-24">
      <Container className="flex flex-col gap-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            badge="Pricing"
            title="Simple. Transparent. Affordable."
            description="Choose the perfect plan for your needs. All prices in USD."
          />
          <Button href="/pricing" variant="ghost">
            View All Plans <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {pricingPreview.map((p) => (
            <Card key={p.name + p.plan} hover className="flex flex-col gap-4">
              <div>
                <p className="text-sm text-muted">{p.name}</p>
                <p className="font-medium">{p.plan}</p>
              </div>
              <p className="text-4xl font-semibold">
                {p.price}
                <span className="text-sm font-normal text-muted">{p.unit}</span>
              </p>
              <ul className="flex flex-1 flex-col gap-2 text-sm text-muted">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button href="/booking" variant="secondary" className="w-full">
                Book Now <ArrowRight className="h-4 w-4" />
              </Button>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}