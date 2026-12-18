import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

const paths = [
  "",
  "/services",
  "/services/social-media",
  "/services/website-development",
  "/pricing",
  "/portfolio",
  "/about",
  "/how-it-works",
  "/faq",
  "/contact",
  "/booking",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();

  return paths.map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    priority: path === "" ? 1 : 0.7,
  }));
}