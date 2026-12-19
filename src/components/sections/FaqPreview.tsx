import { ArrowRight } from "lucide-react";
import type { FaqItem } from "@/types/content";
import { Reveal } from "@/components/motion/Reveal";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function FaqPreview({ faqs }: { faqs: FaqItem[] }) {
  if (faqs.length === 0) return null;

  return (
    <section className="py-16 sm:py-24">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <Reveal className="flex flex-col items-start gap-6">
          <SectionHeading
            badge="FAQ"
            title="Frequently Asked Questions"
            description="Answers to common questions."
          />
          <Button href="/faq" variant="secondary">
            View All FAQs <ArrowRight className="h-4 w-4" />
          </Button>
        </Reveal>
        <Reveal delay={0.1}>
          <Accordion items={faqs.map((f) => ({ q: f.question, a: f.answer }))} />
        </Reveal>
      </Container>
    </section>
  );
}