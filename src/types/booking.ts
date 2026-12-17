import type { LucideIcon } from "lucide-react";

export type CategoryId = "social" | "website";
export type BillingType = "weekly" | "project";
export type DurationId = "one-week" | "four-weeks" | "custom" | "one-time";
export type Channel = "instagram" | "email";

export type Category = {
  id: CategoryId;
  name: string;
  description: string;
  icon: LucideIcon;
};

export type BookingPlan = {
  id: string;
  name: string;
  features: string[];
  recommended?: boolean;
  weekly?: number;
  fourWeeks?: number;
  oneTime?: number;
  startsAt?: boolean;
};

export type CatalogService = {
  id: string;
  name: string;
  summary: string;
  description: string;
  imageUrl: string | null;
  category: CategoryId;
  billing: BillingType;
  terms: string[];
  plans: BookingPlan[];
};

export type BookingCatalog = {
  services: CatalogService[];
};

export type DurationOption = {
  id: DurationId;
  label: string;
  description: string;
};

export type BookingForm = {
  category: CategoryId | "";
  serviceId: string;
  planId: string;
  duration: DurationId | "";
  customWeeks: number;
  fullName: string;
  email: string;
  instagram: string;
  businessName: string;
  website: string;
  description: string;
  date: string;
  time: string;
  timezone: string;
  channel: Channel | "";
  agreed: boolean;
};

export type FormErrors = Partial<Record<keyof BookingForm, string>>;

export type StepProps = {
  form: BookingForm;
  errors: FormErrors;
  update: (patch: Partial<BookingForm>) => void;
};