import { ArrowRight } from "lucide-react";
import { getSiteContent } from "@/lib/content";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { StarGraphic } from "@/components/ui/StarGraphic";

export async function FinalCta() {
  const content = await getSiteContent();

  return (
    <section className="pb-16 sm:pb-24">
      <Container>
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-border bg-card px-6 py-12 sm:px-12 sm:py-16">
            <StarGraphic className="animate-float pointer-events-none absolute -right-10 top-1/2 h-64 w-64 -translate-y-1/2 opacity-40" />
            <div className="relative flex max-w-lg flex-col items-start gap-5">
              <h2 className="text-silver text-3xl font-semibold tracking-tight sm:text-5xl">
                {content.cta_title}
              </h2>
              <p className="text-muted">{content.cta_text}</p>
              <Button href="/booking" size="lg">
                Book Now <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}