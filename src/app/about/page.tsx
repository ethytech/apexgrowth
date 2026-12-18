import type { Metadata } from "next";
import { Check } from "lucide-react";
import { getSiteContent } from "@/lib/content";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FinalCta } from "@/components/sections/FinalCta";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Apexgrowth is an international digital creative studio for businesses, entrepreneurs, creators and personal brands.",
};

export default async function AboutPage() {
  const c = await getSiteContent();

  return (
    <>
      <PageHeader
        badge="About Us"
        title="Built to Help Brands Grow."
        description={c.about_intro}
      />

      <section className="py-16 sm:py-24">
        <Container className="grid gap-10 lg:grid-cols-2">
          <SectionHeading badge="What We Do" title={c.about_what_title} />
          <div className="flex flex-col gap-4 text-muted">
            {c.about_paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </Container>
      </section>

      {c.about_values.length > 0 && (
        <section className="border-y border-border bg-surface py-16 sm:py-24">
          <Container className="flex flex-col gap-10">
            <SectionHeading badge="Our Values" title="What we stand for." />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {c.about_values.map((v) => (
                <Card key={v.title}>
                  <h3 className="font-medium">{v.title}</h3>
                  <p className="mt-2 text-sm text-muted">{v.text}</p>
                </Card>
              ))}
            </div>
          </Container>
        </section>
      )}

      {c.about_promises.length > 0 && (
        <section className="py-16 sm:py-24">
          <Container className="grid gap-10 lg:grid-cols-2">
            <SectionHeading badge="Our Promise" title={c.about_promise_title} />
            <ul className="flex flex-col gap-4">
              {c.about_promises.map((p) => (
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
      )}

      <FinalCta />
    </>
  );
}