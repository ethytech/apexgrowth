import { Check } from "lucide-react";
import { whyChoose } from "@/data/home";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StarGraphic } from "@/components/ui/StarGraphic";

export function WhyChoose() {
  return (
    <section className="relative overflow-hidden border-y border-border bg-surface py-16 sm:py-24">
      <StarGraphic className="pointer-events-none absolute -right-16 top-1/2 h-80 w-80 -translate-y-1/2 opacity-30" />
      <Container className="relative grid gap-10 lg:grid-cols-2">
        <SectionHeading
          badge="Why Choose Us"
          title="Why Choose Apexgrowth?"
          description="We combine creativity, strategy and technology to help you grow in the digital world."
        />
        <ul className="flex flex-col gap-5">
          {whyChoose.map((item) => (
            <li key={item.title} className="flex items-start gap-4">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-card">
                <Check className="h-4 w-4" />
              </span>
              <div>
                <p className="font-medium">{item.title}</p>
                <p className="text-sm text-muted">{item.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}