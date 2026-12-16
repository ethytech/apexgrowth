import { Hero } from "@/components/sections/Hero";
import { ServicesOverview } from "@/components/sections/ServicesOverview";
import { WhyChoose } from "@/components/sections/WhyChoose";
import { FeaturedProjects } from "@/components/sections/FeaturedProjects";
import { PricingPreview } from "@/components/sections/PricingPreview";
import { Process } from "@/components/sections/Process";
import { Testimonials } from "@/components/sections/Testimonials";
import { FaqPreview } from "@/components/sections/FaqPreview";
import { FinalCta } from "@/components/sections/FinalCta";

export default function Home() {
  return (
    <>
      <Hero />
      <ServicesOverview />
      <WhyChoose />
      <FeaturedProjects />
      <PricingPreview />
      <Process />
      <Testimonials />
      <FaqPreview />
      <FinalCta />
    </>
  );
}