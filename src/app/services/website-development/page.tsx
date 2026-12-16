import type { Metadata } from "next";
import { MaintenancePlans, WebsitePlans } from "@/components/sections/WebsitePricing";
import { PageHeader } from "@/components/ui/PageHeader";
import { FinalCta } from "@/components/sections/FinalCta";

export const metadata: Metadata = {
  title: "Website Development",
  description:
    "Professional websites from $129: Launch, Business and fully custom Elite projects, plus monthly maintenance.",
};

export default function WebsiteDevelopmentPage() {
  return (
    <>
      <PageHeader
        badge="Website Development"
        title="Websites Built to Convert."
        description="Modern, fast and responsive websites for your business. One-time project pricing in USD."
      />
      <WebsitePlans />
      <MaintenancePlans />
      <FinalCta />
    </>
  );
}
