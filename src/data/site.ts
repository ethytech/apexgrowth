export type NavLink = {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
};

export const siteConfig = {
  name: "Apexgrowth",
  tagline: "Build. Engage. Grow.",
  email: "apexgrowthmedia97@gmail.com",
  instagram: {
    handle: "apexgrowth_co",
    url: "https://www.instagram.com/apexgrowth_co",
  },
};

export const navLinks: NavLink[] = [
  { label: "Home", href: "/" },
  {
    label: "Services",
    href: "/services",
    children: [
      { label: "All Services", href: "/services" },
      { label: "Social Media Services", href: "/services/social-media" },
      { label: "Website Development", href: "/services/website-development" },
    ],
  },
  { label: "Portfolio", href: "/portfolio" },
  { label: "About", href: "/about" },
  { label: "Pricing", href: "/pricing" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];