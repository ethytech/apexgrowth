import { ArrowRight, Plus } from "lucide-react";
import type { FaqItem } from "@/types/content";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function FaqPreview({ faqs }: { faqs: FaqItem[] }) {
  if (faqs.length === 0) return null;

  return (
    <section className="py-16 sm:py-24">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <div className="flex flex-col items-start gap-6">
          <SectionHeading
            badge="FAQ"
            title="Frequently Asked Questions"
            description="Answers to common questions."
          />
          <Button href="/faq" variant="secondary">
            View All FAQs <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex flex-col gap-3">
          {faqs.map((f) => (
            <details
              key={f.id}
              className="group rounded-xl border border-border bg-card px-5 py-4"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium [&::-webkit-details-marker]:hidden">
                {f.question}
                <Plus className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45" />
              </summary>
              <p className="mt-3 whitespace-pre-line text-sm text-muted">{f.answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}