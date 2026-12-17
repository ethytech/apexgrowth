import { getPublicCatalog } from "@/lib/public-data";
import { Hero } from "@/components/sections/Hero";
import { ServicesOverview } from "@/components/sections/ServicesOverview";
import { WhyChoose } from "@/components/sections/WhyChoose";
import { FeaturedProjects } from "@/components/sections/FeaturedProjects";
import { PricingPreview } from "@/components/sections/PricingPreview";
import { Process } from "@/components/sections/Process";
import { Testimonials } from "@/components/sections/Testimonials";
import { FaqPreview } from "@/components/sections/FaqPreview";
import { FinalCta } from "@/components/sections/FinalCta";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { catalog, error } = await getPublicCatalog();
  if (error) console.error("Could not load services:", error);

  return (
    <>
      <Hero />
      <ServicesOverview services={catalog.services} />
      <WhyChoose />
      <FeaturedProjects />
      <PricingPreview services={catalog.services} />
      <Process />
      <Testimonials />
      <FaqPreview />
      <FinalCta />
    </>
  );
}