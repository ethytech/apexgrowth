export type TitleText = { title: string; text: string };

export type MaintenancePlan = { name: string; monthly: number; features: string[] };

export type ContactInfo = {
  email: string;
  instagramHandle: string;
  instagramUrl: string;
};

export type SocialLink = { label: string; url: string };

export type ContentValues = {
  contact_email: string;
  instagram_handle: string;
  social_facebook_url: string;
  social_tiktok_url: string;
  social_youtube_url: string;
  social_x_url: string;
  social_linkedin_url: string;
  hero_badge: string;
  hero_title: string;
  hero_description: string;
  services_title: string;
  services_description: string;
  why_title: string;
  why_description: string;
  why_points: TitleText[];
  process_title: string;
  process_description: string;
  process_steps: TitleText[];
  cta_title: string;
  cta_text: string;
  about_intro: string;
  about_what_title: string;
  about_paragraphs: string[];
  about_values: TitleText[];
  about_promise_title: string;
  about_promises: string[];
  footer_description: string;
  footer_note: string;
  maintenance_plans: MaintenancePlan[];
  maintenance_limits: string[];
};

export type SiteContent = ContentValues & {
  contact: ContactInfo;
  social: SocialLink[];
  loadError: string | null;
};

export type PortfolioItem = {
  id: string;
  slug: string;
  title: string;
  kind: string;
  description: string;
  projectType: string;
  imageUrl: string | null;
};

export type TestimonialItem = {
  id: string;
  authorName: string;
  authorRole: string;
  quote: string;
};

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};