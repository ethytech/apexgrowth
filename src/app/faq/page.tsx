import type { Metadata } from "next";
import { getPublishedFaqs } from "@/lib/content";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers to common questions about Apexgrowth services, pricing and booking.",
};

export default async function FaqPage() {
  const { rows } = await getPublishedFaqs();

  return (
    <>
      <PageHeader
        badge="FAQ"
        title="Frequently Asked Questions"
        description="Answers to common questions about our services, pricing and booking."
      />
      <section className="py-16 sm:py-24">
        <Container className="flex max-w-3xl flex-col gap-10">
          {rows.length > 0 ? (
            <Accordion items={rows.map((f) => ({ q: f.question, a: f.answer }))} />
          ) : (
            <p className="text-center text-sm text-muted">
              Questions and answers will appear here soon.
            </p>
          )}
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card p-8 text-center">
            <p className="font-medium">Still have a question?</p>
            <Button href="/contact" variant="secondary">
              Contact Us
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}