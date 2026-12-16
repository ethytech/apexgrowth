import type { Metadata } from "next";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { FinalCta } from "@/components/sections/FinalCta";

export const metadata: Metadata = {
  title: "How It Works",
  description: "From booking to delivery in 4 simple steps.",
};

const steps = [
  {
    title: "Book a Service",
    text: "Choose a service category, a package and a duration in our booking form. The total price is calculated for you.",
  },
  {
    title: "Share Your Details",
    text: "Tell us about you, your business, your Instagram and what you want to achieve.",
  },
  {
    title: "Pick a Consultation Time",
    text: "Choose a date, time and timezone, and whether you prefer to hear from us by Instagram DM or email.",
  },
  {
    title: "We Review and Confirm",
    text: "We review your request and confirm it once approved. We agree the details, including payment, before any work begins.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHeader
        badge="How It Works"
        title="Your Success in 4 Simple Steps."
        description="A smooth process from booking to results."
      />

      <section className="py-16 sm:py-24">
        <Container className="grid gap-4 md:grid-cols-2">
          {steps.map((s, i) => (
            <Card key={s.title} className="flex gap-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/30 text-lg font-medium">
                {i + 1}
              </span>
              <div>
                <h2 className="text-lg font-medium">{s.title}</h2>
                <p className="mt-2 text-sm text-muted">{s.text}</p>
              </div>
            </Card>
          ))}
        </Container>
        <Container className="mt-4">
          <Card className="bg-surface">
            <p className="text-sm font-medium">Please note</p>
            <p className="mt-2 text-sm text-muted">
              Submitting a booking is a request, not a confirmed order. Your booking
              is only confirmed after we review and approve it.
            </p>
          </Card>
        </Container>
      </section>

      <FinalCta />
    </>
  );
}