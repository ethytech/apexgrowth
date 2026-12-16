import type { Metadata } from "next";
import { socialServices } from "@/data/pricing";
import { PageHeader } from "@/components/ui/PageHeader";
import { ServiceBlock } from "@/components/sections/ServiceBlock";
import { MaintenancePlans, WebsitePlans } from "@/components/sections/WebsitePricing";
import { FinalCta } from "@/components/sections/FinalCta";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple, transparent pricing for social media services and website development. All prices in USD.",
};

export default function PricingPage() {
  return (
    <>
      <PageHeader
        badge="Pricing"
        title="Simple. Transparent. Affordable."
        description="Choose the perfect plan for your needs. All prices are in USD."
      />
      {socialServices.map((s) => (
        <ServiceBlock key={s.id} service={s} />
      ))}
      <WebsitePlans />
      <MaintenancePlans />
      <FinalCta />
    </>
  );
}
