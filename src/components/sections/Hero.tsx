import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { StarGraphic } from "@/components/ui/StarGraphic";

export function Hero({
  badge,
  title,
  description,
}: {
  badge: string;
  title: string;
  description: string;
}) {
  return (
    <section className="relative overflow-hidden">
      <div className="animate-drift pointer-events-none absolute -inset-[15%] bg-[radial-gradient(ellipse_at_70%_20%,rgba(255,255,255,0.07),transparent_60%)]" />
      <Container className="relative grid items-center gap-8 py-16 sm:py-24 lg:grid-cols-2 lg:py-32">
        <div className="flex flex-col items-start gap-6">
          <Badge className="animate-fade-up">{badge}</Badge>
          <h1 className="text-silver animate-fade-up text-5xl font-semibold leading-[1.05] tracking-tight [animation-delay:80ms] sm:text-6xl lg:text-7xl">
            {title}
          </h1>
          <p className="animate-fade-up max-w-md text-base text-muted [animation-delay:180ms] sm:text-lg">
            {description}
          </p>
          <div className="animate-fade-up flex flex-wrap gap-3 [animation-delay:280ms]">
            <Button href="/booking" size="lg">
              Book a Service <ArrowRight className="h-4 w-4" />
            </Button>
            <Button href="/portfolio" variant="secondary" size="lg">
              Explore Our Work
            </Button>
          </div>
        </div>

        <div
          className="animate-fade-up relative flex h-72 items-center justify-center [animation-delay:200ms] sm:h-96 lg:h-[30rem]"
        >
          <StarGraphic className="animate-float h-full max-h-[26rem] w-auto drop-shadow-[0_20px_60px_rgba(255,255,255,0.12)]" />
          <div className="animate-sway absolute right-2 top-4 h-14 w-14 opacity-70 sm:h-20 sm:w-20">
            <StarGraphic className="animate-float h-full w-full [animation-delay:-3s]" />
          </div>
        </div>
      </Container>
    </section>
  );
}