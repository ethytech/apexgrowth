import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { services } from "@/data/home";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function ServicesOverview() {
  return (
    <section className="py-16 sm:py-24">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          badge="Our Services"
          title="Everything You Need to Grow Online."
          description="From content to code, we've got you covered."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {services.map(({ title, description, from, href, icon: Icon }) => (
            <Link key={title} href={href} className="group">
              <Card hover className="relative flex h-full min-h-48 flex-col justify-between overflow-hidden">
                <Icon className="pointer-events-none absolute -right-4 -top-4 h-40 w-40 text-white/[0.04] transition-transform duration-500 group-hover:scale-110" />
                <div className="relative">
                  <Icon className="mb-4 h-6 w-6" />
                  <h3 className="text-lg font-medium">{title}</h3>
                  <p className="mt-1 max-w-xs text-sm text-muted">{description}</p>
                </div>
                <p className="relative mt-6 flex items-center gap-2 text-sm">
                  {from}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </p>
              </Card>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}