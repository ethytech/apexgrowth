import { Check } from "lucide-react";
import type { TitleText } from "@/types/content";
import { Reveal } from "@/components/motion/Reveal";
import { StaggerList, StaggerListItem } from "@/components/motion/Stagger";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StarGraphic } from "@/components/ui/StarGraphic";

export function WhyChoose({
  title,
  description,
  points,
}: {
  title: string;
  description: string;
  points: TitleText[];
}) {
  return (
    <section className="relative overflow-hidden border-y border-border bg-surface py-16 sm:py-24">
      <StarGraphic className="animate-float pointer-events-none absolute -right-16 top-1/2 h-80 w-80 -translate-y-1/2 opacity-30" />
      <Container className="relative grid gap-10 lg:grid-cols-2">
        <Reveal>
          <SectionHeading badge="Why Choose Us" title={title} description={description} />
        </Reveal>
        <StaggerList className="flex flex-col gap-5">
          {points.map((item) => (
            <StaggerListItem key={item.title} className="flex items-start gap-4">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-card">
                <Check className="h-4 w-4" />
              </span>
              <div>
                <p className="font-medium">{item.title}</p>
                <p className="text-sm text-muted">{item.text}</p>
              </div>
            </StaggerListItem>
          ))}
        </StaggerList>
      </Container>
    </section>
  );
}