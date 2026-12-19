import { Quote } from "lucide-react";
import type { TestimonialItem } from "@/types/content";
import { Reveal } from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Testimonials({ testimonials }: { testimonials: TestimonialItem[] }) {
  if (testimonials.length === 0) return null;

  return (
    <section className="border-y border-border bg-surface py-16 sm:py-24">
      <Container className="flex flex-col gap-10">
        <Reveal>
          <SectionHeading badge="Testimonials" title="What Clients Say" />
        </Reveal>
        <Stagger className="grid gap-4 md:grid-cols-2">
          {testimonials.map((t) => (
            <StaggerItem key={t.id} className="h-full">
              <Card className="h-full">
                <Quote className="mb-3 h-5 w-5 text-muted" />
                <p className="whitespace-pre-line text-sm">{t.quote}</p>
                <p className="mt-4 text-sm font-medium">{t.authorName}</p>
                {t.authorRole && <p className="text-xs text-muted">{t.authorRole}</p>}
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  );
}