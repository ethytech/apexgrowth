import type { Metadata } from "next";
import Link from "next/link";
import { socialServices } from "@/data/pricing";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { ServiceBlock } from "@/components/sections/ServiceBlock";
import { FinalCta } from "@/components/sections/FinalCta";

export const metadata: Metadata = {
  title: "Social Media Services",
  description:
    "Video editing, social media engagement and social media management with clear weekly pricing.",
};

export default function SocialMediaPage() {
  return (
    <>
      <PageHeader
        badge="Social Media Services"
        title="Content and Community, Handled."
        description="Video editing, manual engagement and full account management. All prices in USD."
      />

      <Container className="flex flex-wrap justify-center gap-2 py-6">
        {socialServices.map((s) => (
          <Link
            key={s.id}
            href={`#${s.id}`}
            className="rounded-full border border-border bg-card px-4 py-2 text-sm text-muted transition-colors hover:text-foreground"
          >
            {s.name}
          </Link>
        ))}
      </Container>

      {socialServices.map((s) => (
        <ServiceBlock key={s.id} service={s} />
      ))}

      <FinalCta />
    </>
  );
}