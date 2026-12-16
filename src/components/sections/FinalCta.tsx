import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { StarGraphic } from "@/components/ui/StarGraphic";

export function FinalCta() {
  return (
    <section className="pb-16 sm:pb-24">
      <Container>
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card px-6 py-12 sm:px-12 sm:py-16">
          <StarGraphic className="pointer-events-none absolute -right-10 top-1/2 h-64 w-64 -translate-y-1/2 opacity-40" />
          <div className="relative flex max-w-lg flex-col items-start gap-5">
            <h2 className="text-silver text-3xl font-semibold tracking-tight sm:text-5xl">
              Ready to Grow Your Business?
            </h2>
            <p className="text-muted">
              Book a service today and take the next step toward your goals.
            </p>
            <Button href="/booking" size="lg">
              Book Now <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}