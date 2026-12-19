import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Code2,
  Share2,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import { fromPrice } from "@/lib/catalog";
import type { CatalogService } from "@/types/booking";
import { Reveal } from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

const iconBySlug: Record<string, LucideIcon> = {
  "video-editing": Video,
  engagement: Users,
  management: CalendarDays,
  website: Code2,
};

function iconFor(service: CatalogService): LucideIcon {
  return iconBySlug[service.id] ?? (service.category === "website" ? Code2 : Share2);
}

export function ServicesOverview({
  services,
  title,
  description,
}: {
  services: CatalogService[];
  title: string;
  description: string;
}) {
  if (services.length === 0) return null;

  return (
    <section className="py-16 sm:py-24">
      <Container className="flex flex-col gap-10">
        <Reveal>
          <SectionHeading badge="Our Services" title={title} description={description} />
        </Reveal>
        <Stagger className="grid gap-4 sm:grid-cols-2">
          {services.map((service) => {
            const Icon = iconFor(service);
            const from = fromPrice(service);
            const href =
              service.category === "website"
                ? "/services/website-development"
                : "/services/social-media";

            return (
              <StaggerItem key={service.id} className="h-full">
                <Link href={href} className="group block h-full">
                  <Card
                    hover
                    className="relative flex h-full min-h-48 flex-col justify-between overflow-hidden"
                  >
                    {service.imageUrl ? (
                      <Image
                        src={service.imageUrl}
                        alt=""
                        fill
                        sizes="(min-width: 640px) 50vw, 100vw"
                        className="pointer-events-none object-cover opacity-20 transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <Icon className="pointer-events-none absolute -right-4 -top-4 h-40 w-40 text-white/[0.04] transition-transform duration-700 ease-out group-hover:scale-110" />
                    )}
                    <div className="relative">
                      <Icon className="mb-4 h-6 w-6 transition-transform duration-300 group-hover:-translate-y-0.5" />
                      <h3 className="text-lg font-medium">{service.name}</h3>
                      <p className="mt-1 max-w-xs text-sm text-muted">{service.summary}</p>
                    </div>
                    {from && (
                      <p className="relative mt-6 flex items-center gap-2 text-sm">
                        {from}
                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                      </p>
                    )}
                  </Card>
                </Link>
              </StaggerItem>
            );
          })}
        </Stagger>
      </Container>
    </section>
  );
}