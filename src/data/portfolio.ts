export type Project = {
  slug: string;
  title: string;
  kind: string;
  description: string;
  type: "Concept" | "Client project" | "Own project";
  image?: string; // e.g. "/portfolio/berserk.jpg" (file goes in public/portfolio)
};

export const projects: Project[] = [
  {
    slug: "berserk",
    title: "BERSERK",
    kind: "Fitness center website",
    description: "A premium fitness center website with a bold, dark visual style.",
    type: "Concept",
  },
  {
    slug: "mk-hotel-hawassa",
    title: "MK Hotel Hawassa",
    kind: "Hotel website",
    description: "A clean, elegant website design for a hotel in Hawassa.",
    type: "Concept",
  },
  {
    slug: "purespace-cleaning",
    title: "PureSpace Cleaning",
    kind: "Cleaning service website",
    description: "A modern website design for a professional cleaning service.",
    type: "Concept",
  },
  {
    slug: "apexgrowth",
    title: "Apexgrowth",
    kind: "Brand and website",
    description: "Our own brand identity and website.",
    type: "Own project",
  },
];