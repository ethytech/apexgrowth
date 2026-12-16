import type { Metadata } from "next";
import { Check } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FinalCta } from "@/components/sections/FinalCta";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Apexgrowth is an international digital creative studio for businesses, entrepreneurs, creators and personal brands.",
};

const values = [
  { title: "Premium", text: "Polished work and attention to detail in everything we deliver." },
  { title: "Professional", text: "Clear communication, honest scope and agreed timelines." },
  { title: "Modern", text: "Current design, fast websites and fresh content formats." },
  { title: "Creative", text: "Original ideas built around your brand, not copied templates." },
  { title: "Reliable", text: "We confirm what we can deliver, then deliver what we confirm." },
  { title: "International", text: "We work with clients across timezones and borders." },
];

const promises = [
  "No bots, fake followers or artificial engagement.",
  "No guaranteed growth and no invented results.",
  "Clear scope and pricing before work begins.",
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        badge="About Us"
        title="Built to Help Brands Grow."
        description="Apexgrowth is an international digital creative studio for businesses, entrepreneurs, creators and personal brands."
      />

      <section className="py-16 sm:py-24">
        <Container className="grid gap-10 lg:grid-cols-2">
          <SectionHeading badge="What We Do" title="Creative work for a stronger digital presence." />
          <div className="flex flex-col gap-4 text-muted">
            <p>
              We help businesses strengthen their digital presence through creative
              content, social media services and professional website development.
            </p>
            <p>
              Our work has two divisions. Social Media Services covers video
              editing, community engagement and account management. Website Design
              and Development covers everything from a simple three-page site to a
              custom platform with bookings and an admin dashboard.
            </p>
            <p>
              Every project starts with a conversation, a clear scope and a
              transparent price.
            </p>
          </div>
        </Container>
      </section>

      <section className="border-y border-border bg-surface py-16 sm:py-24">
        <Container className="flex flex-col gap-10">
          <SectionHeading badge="Our Values" title="What we stand for." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((v) => (
              <Card key={v.title}>
                <h3 className="font-medium">{v.title}</h3>
                <p className="mt-2 text-sm text-muted">{v.text}</p>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-24">
        <Container className="grid gap-10 lg:grid-cols-2">
          <SectionHeading badge="Our Promise" title="Honest by default." />
          <ul className="flex flex-col gap-4">
            {promises.map((p) => (
              <li key={p} className="flex items-start gap-4">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-card">
                  <Check className="h-4 w-4" />
                </span>
                <p className="text-sm">{p}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <FinalCta />
    </>
  );
}