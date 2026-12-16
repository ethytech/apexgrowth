import { Quote } from "lucide-react";
import { testimonials } from "@/data/home";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Testimonials() {
  if (testimonials.length === 0) return null;

  return (
    <section className="border-y border-border bg-surface py-16 sm:py-24">
      <Container className="flex flex-col gap-10">
        <SectionHeading badge="Testimonials" title="What Clients Say" />
        <div className="grid gap-4 md:grid-cols-2">
          {testimonials.map((t) => (
            <Card key={t.name}>
              <Quote className="mb-3 h-5 w-5 text-muted" />
              <p className="text-sm">{t.quote}</p>
              <p className="mt-4 text-sm font-medium">{t.name}</p>
              <p className="text-xs text-muted">{t.role}</p>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}