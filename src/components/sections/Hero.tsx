import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { StarGraphic } from "@/components/ui/StarGraphic";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,rgba(255,255,255,0.07),transparent_60%)]" />
      <Container className="relative grid items-center gap-8 py-16 sm:py-24 lg:grid-cols-2 lg:py-32">
        <div className="flex flex-col items-start gap-6">
          <Badge>Creative Digital Agency</Badge>
          <h1 className="text-silver text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            Build. Engage. Grow.
          </h1>
          <p className="max-w-md text-base text-muted sm:text-lg">
            Creative digital solutions to help businesses build stronger brands,
            engage their audiences and grow online.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button href="/booking" size="lg">
              Book a Service <ArrowRight className="h-4 w-4" />
            </Button>
            <Button href="/portfolio" variant="secondary" size="lg">
              Explore Our Work
            </Button>
          </div>
        </div>

        <div className="relative flex h-72 items-center justify-center sm:h-96 lg:h-[30rem]">
          <StarGraphic className="animate-float h-full max-h-[26rem] w-auto drop-shadow-[0_20px_60px_rgba(255,255,255,0.12)]" />
          <StarGraphic className="animate-float absolute right-2 top-4 h-14 w-14 opacity-70 [animation-delay:-3s] sm:h-20 sm:w-20" />
        </div>
      </Container>
    </section>
  );
}