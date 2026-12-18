import {
  getPublishedFaqs,
  getPublishedPortfolio,
  getPublishedTestimonials,
  getSiteContent,
} from "@/lib/content";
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
  const [catalogRes, content, portfolio, testimonials, faqs] = await Promise.all([
    getPublicCatalog(),
    getSiteContent(),
    getPublishedPortfolio(4),
    getPublishedTestimonials(6),
    getPublishedFaqs(4),
  ]);

  if (catalogRes.error) console.error("Could not load services:", catalogRes.error);

  return (
    <>
      <Hero
        badge={content.hero_badge}
        title={content.hero_title}
        description={content.hero_description}
      />
      <ServicesOverview
        services={catalogRes.catalog.services}
        title={content.services_title}
        description={content.services_description}
      />
      <WhyChoose
        title={content.why_title}
        description={content.why_description}
        points={content.why_points}
      />
      <FeaturedProjects projects={portfolio.rows} />
      <PricingPreview services={catalogRes.catalog.services} />
      <Process
        title={content.process_title}
        description={content.process_description}
        steps={content.process_steps}
      />
      <Testimonials testimonials={testimonials.rows} />
      <FaqPreview faqs={faqs.rows} />
      <FinalCta />
    </>
  );
}