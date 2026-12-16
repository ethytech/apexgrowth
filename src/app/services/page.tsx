import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Code, Share2 } from "lucide-react";
import { usd } from "@/lib/format";
import { socialServices, websitePlans } from "@/data/pricing";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { FinalCta } from "@/components/sections/FinalCta";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Social media services and website development to help your business grow online.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        badge="Our Services"
        title="Everything You Need to Grow Online."
        description="Two divisions, one goal: a stronger digital presence for your business."
      />

      <section className="py-16 sm:py-24">
        <Container className="grid gap-6 lg:grid-cols-2">
          <Link href="/services/social-media" className="group">
            <Card hover className="flex h-full flex-col gap-6">
              <Share2 className="h-7 w-7" />
              <div>
                <h2 className="text-2xl font-semibold">Social Media Services</h2>
                <p className="mt-2 text-sm text-muted">
                  Creative content and consistent activity for your social channels.
                </p>
              </div>
              <ul className="flex flex-col divide-y divide-border text-sm">
                {socialServices.map((s) => (
                  <li key={s.id} className="flex items-center justify-between py-3">
                    <span>{s.name}</span>
                    <span className="text-muted">
                      From {usd(Math.min(...s.plans.map((p) => p.weekly)))}/week
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-auto flex items-center gap-2 text-sm">
                Explore social media services
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </p>
            </Card>
          </Link>

          <Link href="/services/website-development" className="group">
            <Card hover className="flex h-full flex-col gap-6">
              <Code className="h-7 w-7" />
              <div>
                <h2 className="text-2xl font-semibold">Website Development</h2>
                <p className="mt-2 text-sm text-muted">
                  Modern, fast and responsive websites, from simple to fully custom.
                </p>
              </div>
              <ul className="flex flex-col divide-y divide-border text-sm">
                {websitePlans.map((p) => (
                  <li key={p.id} className="flex items-center justify-between py-3">
                    <span>{p.name}</span>
                    <span className="text-muted">
                      {p.startsAt ? "From " : ""}
                      {usd(p.price)}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-auto flex items-center gap-2 text-sm">
                Explore website development
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </p>
            </Card>
          </Link>
        </Container>
      </section>

      <FinalCta />
    </>
  );
}