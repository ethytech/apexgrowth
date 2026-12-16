import { Code2, Share2 } from "lucide-react";
import { socialServices, websitePlans } from "./pricing";
import type {
  BookingPlan,
  CatalogService,
  Category,
  CategoryId,
  DurationOption,
} from "@/types/booking";

export const MIN_CUSTOM_WEEKS = 2;
export const MAX_CUSTOM_WEEKS = 26;

export const categories: Category[] = [
  {
    id: "social",
    name: "Social Media Services",
    description: "Video editing, engagement and account management.",
    icon: Share2,
  },
  {
    id: "website",
    name: "Website Development",
    description: "Modern, responsive websites. One-time project pricing.",
    icon: Code2,
  },
];

export const catalogServices: CatalogService[] = [
  ...socialServices.map((s) => ({
    id: s.id,
    name: s.name,
    summary: s.summary,
    category: "social" as const,
  })),
  {
    id: "website",
    name: "Website Development",
    summary: "A website built for your business, from simple to fully custom.",
    category: "website" as const,
  },
];

const plansByService: Record<string, BookingPlan[]> = {
  website: websitePlans.map((p) => ({
    id: p.id,
    name: p.name,
    features: p.features,
    recommended: p.recommended,
    oneTime: p.price,
    startsAt: p.startsAt,
  })),
};

for (const s of socialServices) {
  plansByService[s.id] = s.plans.map((p) => ({
    id: p.id,
    name: p.name,
    features: p.features,
    recommended: p.recommended,
    weekly: p.weekly,
    fourWeeks: p.fourWeeks,
  }));
}

export function getPlans(serviceId: string): BookingPlan[] {
  return plansByService[serviceId] ?? [];
}

const socialDurations: DurationOption[] = [
  { id: "one-week", label: "One week", description: "Try a package for a single week." },
  { id: "four-weeks", label: "Four weeks", description: "A full 4-week block in one booking." },
  {
    id: "custom",
    label: "Custom duration",
    description: `Choose your own number of weeks (${MIN_CUSTOM_WEEKS} to ${MAX_CUSTOM_WEEKS}).`,
  },
];

const websiteDurations: DurationOption[] = [
  { id: "one-time", label: "One-time project", description: "Priced per project, not per week." },
];

export function getDurations(category: CategoryId | ""): DurationOption[] {
  if (category === "social") return socialDurations;
  if (category === "website") return websiteDurations;
  return [];
}

export const fallbackTimezones = [
  "Africa/Addis_Ababa",
  "Africa/Cairo",
  "Africa/Johannesburg",
  "Africa/Lagos",
  "Africa/Nairobi",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/New_York",
  "America/Sao_Paulo",
  "America/Toronto",
  "Asia/Dubai",
  "Asia/Hong_Kong",
  "Asia/Karachi",
  "Asia/Kolkata",
  "Asia/Manila",
  "Asia/Riyadh",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
  "Europe/Berlin",
  "Europe/Istanbul",
  "Europe/London",
  "Europe/Madrid",
  "Europe/Paris",
  "Europe/Rome",
  "Pacific/Auckland",
  "UTC",
];