import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import type {
  ContentValues,
  FaqItem,
  MaintenancePlan,
  PortfolioItem,
  SiteContent,
  TestimonialItem,
  TitleText,
} from "@/types/content";

export const contentDefaults: ContentValues = {
  contact_email: "apexgrowthmedia97@gmail.com",
  instagram_handle: "apexgrowth_co",
  social_facebook_url: "",
  social_tiktok_url: "",
  social_youtube_url: "",
  social_x_url: "",
  social_linkedin_url: "",

  hero_badge: "Creative Digital Agency",
  hero_title: "Build. Engage. Grow.",
  hero_description:
    "Creative digital solutions to help businesses build stronger brands, engage their audiences and grow online.",

  services_title: "Everything You Need to Grow Online.",
  services_description: "From content to code, we've got you covered.",

  why_title: "Why Choose Apexgrowth?",
  why_description:
    "We combine creativity, strategy and technology to help you grow in the digital world.",
  why_points: [
    { title: "Premium Quality", text: "Careful, polished work on every project." },
    { title: "On-Time Delivery", text: "Clear timelines agreed before we start." },
    { title: "Dedicated Support", text: "Direct communication from booking to delivery." },
  ],

  process_title: "Your Success in 4 Simple Steps.",
  process_description: "A smooth process from booking to results.",
  process_steps: [
    { title: "Book a Service", text: "Choose what you need." },
    { title: "Pick a Package", text: "Select the right plan." },
    { title: "Share Details", text: "Tell us about your project." },
    { title: "We Get to Work", text: "We confirm and start." },
  ],

  cta_title: "Ready to Grow Your Business?",
  cta_text: "Book a service today and take the next step toward your goals.",

  about_intro:
    "Apexgrowth is an international digital creative studio for businesses, entrepreneurs, creators and personal brands.",
  about_what_title: "Creative work for a stronger digital presence.",
  about_paragraphs: [
    "We help businesses strengthen their digital presence through creative content, social media services and professional website development.",
    "Our work has two divisions. Social Media Services covers video editing, community engagement and account management. Website Design and Development covers everything from a simple three-page site to a custom platform with bookings and an admin dashboard.",
    "Every project starts with a conversation, a clear scope and a transparent price.",
  ],
  about_values: [
    { title: "Premium", text: "Polished work and attention to detail in everything we deliver." },
    { title: "Professional", text: "Clear communication, honest scope and agreed timelines." },
    { title: "Modern", text: "Current design, fast websites and fresh content formats." },
    { title: "Creative", text: "Original ideas built around your brand, not copied templates." },
    { title: "Reliable", text: "We confirm what we can deliver, then deliver what we confirm." },
    { title: "International", text: "We work with clients across timezones and borders." },
  ],
  about_promise_title: "Honest by default.",
  about_promises: [
    "No bots, fake followers or artificial engagement.",
    "No guaranteed growth and no invented results.",
    "Clear scope and pricing before work begins.",
  ],

  footer_description:
    "Creative content, social media services and professional website development for businesses and creators.",
  footer_note: "Designed for growth.",

  maintenance_plans: [
    {
      name: "Essential",
      monthly: 9,
      features: [
        "Uptime and security checks",
        "Software and dependency updates",
        "Up to 1 small content update per month",
        "Email support",
      ],
    },
    {
      name: "Business",
      monthly: 39,
      features: [
        "Everything in Essential",
        "Up to 4 small content updates per month",
        "Monthly backup check",
        "Monthly analytics summary",
        "Priority email support",
      ],
    },
    {
      name: "Premium",
      monthly: 79,
      features: [
        "Everything in Business",
        "Up to 10 small content updates per month",
        "Minor design tweaks",
        "Quarterly SEO check",
        "Fastest response times",
      ],
    },
  ],
  maintenance_limits: [
    "A small update is a text change, image swap or link fix. New pages, new features and redesigns are quoted separately.",
    "Domain, hosting and paid third-party costs are separate, where applicable.",
    "Unused updates do not roll over to the next month.",
  ],
};

const PAIR_KEYS = new Set(["why_points", "process_steps", "about_values"]);
const LIST_KEYS = new Set(["about_paragraphs", "about_promises", "maintenance_limits"]);

const SOCIAL_KEYS = [
  ["social_facebook_url", "Facebook"],
  ["social_tiktok_url", "TikTok"],
  ["social_youtube_url", "YouTube"],
  ["social_x_url", "X"],
  ["social_linkedin_url", "LinkedIn"],
] as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HANDLE_RE = /^[A-Za-z0-9._]{1,30}$/;
const HTTPS_RE = /^https:\/\/\S+$/;

const isString = (v: unknown): v is string => typeof v === "string";

function isTitleText(v: unknown): v is TitleText {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return isString(o.title) && isString(o.text);
}

function isPlan(v: unknown): v is MaintenancePlan {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return (
    isString(o.name) &&
    typeof o.monthly === "number" &&
    Number.isFinite(o.monthly) &&
    Array.isArray(o.features) &&
    o.features.every(isString)
  );
}

function coerce(key: keyof ContentValues, value: unknown): unknown {
  const fallback = contentDefaults[key];

  if (typeof fallback === "string") {
    if (!isString(value)) return fallback;
    const text = value.trim();
    return text === "" && fallback !== "" ? fallback : text;
  }

  if (!Array.isArray(value)) return fallback;

  if (PAIR_KEYS.has(key)) {
    return value.every(isTitleText)
      ? value.map((p) => ({ title: p.title, text: p.text }))
      : fallback;
  }
  if (LIST_KEYS.has(key)) {
    return value.every(isString) ? value : fallback;
  }
  if (key === "maintenance_plans") {
    return value.every(isPlan) ? value : fallback;
  }
  return fallback;
}

// Never throws. If the database cannot be reached, the original text is used.
async function loadSiteContent(): Promise<SiteContent> {
  let rows: { key: string; value: unknown }[] = [];
  let loadError: string | null = null;

  try {
    const { data, error } = await createPublicClient()
      .from("site_settings")
      .select("key,value");
    if (error) loadError = error.message;
    else rows = (data ?? []) as { key: string; value: unknown }[];
  } catch (e) {
    loadError = e instanceof Error ? e.message : "Could not load website text.";
  }

  const stored = new Map(rows.map((r) => [r.key, r.value]));
  const values: Record<string, unknown> = {};

  for (const key of Object.keys(contentDefaults) as (keyof ContentValues)[]) {
    values[key] = stored.has(key) ? coerce(key, stored.get(key)) : contentDefaults[key];
  }

  const v = values as ContentValues;
  const handle = HANDLE_RE.test(v.instagram_handle)
    ? v.instagram_handle
    : contentDefaults.instagram_handle;
  const email = EMAIL_RE.test(v.contact_email) ? v.contact_email : contentDefaults.contact_email;

  return {
    ...v,
    contact_email: email,
    instagram_handle: handle,
    contact: {
      email,
      instagramHandle: handle,
      instagramUrl: `https://www.instagram.com/${handle}`,
    },
    social: SOCIAL_KEYS.map(([key, label]) => ({ label, url: v[key] })).filter((s) =>
      HTTPS_RE.test(s.url)
    ),
    loadError,
  };
}

export async function getPublishedPortfolio(limit?: number) {
  let query = createPublicClient()
    .from("portfolio")
    .select("id,slug,title,kind,description,project_type,image_url")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (limit) query = query.limit(limit);

  const { data, error } = await query;
  if (error) return { rows: [] as PortfolioItem[], error: error.message };

  type Row = {
    id: string;
    slug: string;
    title: string;
    kind: string | null;
    description: string | null;
    project_type: string;
    image_url: string | null;
  };

  return {
    rows: ((data ?? []) as Row[]).map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      kind: r.kind ?? "",
      description: r.description ?? "",
      projectType: r.project_type,
      imageUrl: r.image_url,
    })),
    error: null,
  };
}

export async function getPublishedTestimonials(limit?: number) {
  let query = createPublicClient()
    .from("testimonials")
    .select("id,author_name,author_role,quote")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (limit) query = query.limit(limit);

  const { data, error } = await query;
  if (error) return { rows: [] as TestimonialItem[], error: error.message };

  type Row = { id: string; author_name: string; author_role: string | null; quote: string };

  return {
    rows: ((data ?? []) as Row[]).map((r) => ({
      id: r.id,
      authorName: r.author_name,
      authorRole: r.author_role ?? "",
      quote: r.quote,
    })),
    error: null,
  };
}

export async function getPublishedFaqs(limit?: number) {
  let query = createPublicClient()
    .from("faqs")
    .select("id,question,answer")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (limit) query = query.limit(limit);

  const { data, error } = await query;
  if (error) return { rows: [] as FaqItem[], error: error.message };

  return { rows: (data ?? []) as unknown as FaqItem[] & never[], error: null } as {
    rows: FaqItem[];
    error: string | null;
  };
}
export const getSiteContent = cache(loadSiteContent);