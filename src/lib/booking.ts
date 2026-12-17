import {
  categories,
  fallbackTimezones,
  MAX_CUSTOM_WEEKS,
  MIN_CUSTOM_WEEKS,
} from "@/data/booking";
import { usd } from "@/lib/format";
import type {
  BookingCatalog,
  BookingForm,
  BookingPlan,
  DurationId,
  FormErrors,
} from "@/types/booking";

export const emptyForm: BookingForm = {
  category: "",
  serviceId: "",
  planId: "",
  duration: "",
  customWeeks: 2,
  fullName: "",
  email: "",
  instagram: "",
  businessName: "",
  website: "",
  description: "",
  date: "",
  time: "",
  timezone: "",
  channel: "",
  agreed: false,
};

export const MAX_DESCRIPTION = 500;

/* ---------- Pricing ---------- */

export type Price = { amount: number; display: string; note?: string };

export function calculatePrice(
  plan: BookingPlan | undefined,
  duration: DurationId | "",
  customWeeks: number
): Price | null {
  if (!plan || !duration) return null;

  if (duration === "one-time") {
    if (plan.oneTime === undefined) return null;
    return {
      amount: plan.oneTime,
      display: `${plan.startsAt ? "From " : ""}${usd(plan.oneTime)}`,
      note: plan.startsAt
        ? "Starting price. Extra functionality is quoted separately."
        : undefined,
    };
  }

  if (plan.weekly === undefined || plan.fourWeeks === undefined) return null;

  if (duration === "one-week") {
    return { amount: plan.weekly, display: usd(plan.weekly) };
  }
  if (duration === "four-weeks") {
    return { amount: plan.fourWeeks, display: usd(plan.fourWeeks) };
  }
  if (
    duration === "custom" &&
    Number.isInteger(customWeeks) &&
    customWeeks >= MIN_CUSTOM_WEEKS &&
    customWeeks <= MAX_CUSTOM_WEEKS
  ) {
    const amount = Math.round(plan.weekly * customWeeks * 100) / 100;
    return {
      amount,
      display: usd(amount),
      note: `${customWeeks} weeks at ${usd(plan.weekly)}/week`,
    };
  }
  return null;
}

export function durationLabel(d: DurationId | "", weeks: number) {
  switch (d) {
    case "one-week":
      return "One week";
    case "four-weeks":
      return "Four weeks";
    case "custom":
      return `${weeks} weeks (custom)`;
    case "one-time":
      return "One-time project";
    default:
      return "";
  }
}

export function getSelection(form: BookingForm, catalog: BookingCatalog) {
  const category = categories.find((c) => c.id === form.category);
  const service = catalog.services.find((s) => s.id === form.serviceId);
  const plan = service?.plans.find((p) => p.id === form.planId);
  const duration = durationLabel(form.duration, form.customWeeks);
  const price = calculatePrice(plan, form.duration, form.customWeeks);
  return { category, service, plan, duration, price };
}

/* ---------- Helpers ---------- */

export function isoDate(daysFromNow = 0) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function formatTime(value: string) {
  const [h, m] = value.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}

export const timeSlots = Array.from({ length: 14 }, (_, i) => {
  const value = `${String(8 + i).padStart(2, "0")}:00`;
  return { value, label: formatTime(value) };
});

export function detectTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch {
    return "";
  }
}

export function getTimezones(current: string): string[] {
  let list: string[] = fallbackTimezones;
  try {
    const intl = Intl as unknown as {
      supportedValuesOf?: (key: string) => string[];
    };
    if (typeof intl.supportedValuesOf === "function") {
      list = intl.supportedValuesOf("timeZone");
    }
  } catch {
    // keep fallback list
  }
  const set = new Set<string>(["UTC", ...list]);
  if (current) set.add(current);
  return Array.from(set).sort();
}

export function cleanInstagram(value: string) {
  return value.trim().replace(/^@+/, "");
}

// Returns "" for empty, a clean URL for valid input, or null for invalid input.
export function normalizeUrl(value: string): string | null {
  const v = value.trim();
  if (!v) return "";
  try {
    const url = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
    if (!url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function generateReference() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const now = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  const stamp = `${String(now.getFullYear()).slice(2)}${p(now.getMonth() + 1)}${p(now.getDate())}`;
  const random = crypto.getRandomValues(new Uint32Array(4));
  const code = Array.from(random, (n) => chars[n % chars.length]).join("");
  return `AG-${stamp}-${code}`;
}

/* ---------- Validation ---------- */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INSTAGRAM_RE = /^[A-Za-z0-9._]{1,30}$/;

export function validateStep(step: number, f: BookingForm): FormErrors {
  const e: FormErrors = {};

  if (step === 0) {
    if (!f.category) e.category = "Please choose a service category.";
    else if (!f.serviceId) e.serviceId = "Please choose a service.";
  }

  if (step === 1) {
    if (!f.planId) e.planId = "Please choose a package.";
    if (!f.duration) {
      e.duration = "Please choose a duration.";
    } else if (
      f.duration === "custom" &&
      (!Number.isInteger(f.customWeeks) ||
        f.customWeeks < MIN_CUSTOM_WEEKS ||
        f.customWeeks > MAX_CUSTOM_WEEKS)
    ) {
      e.customWeeks = `Enter a whole number of weeks from ${MIN_CUSTOM_WEEKS} to ${MAX_CUSTOM_WEEKS}.`;
    }
  }

  if (step === 2) {
    if (f.fullName.trim().length < 2) e.fullName = "Please enter your full name.";
    if (!EMAIL_RE.test(f.email.trim()))
      e.email = "Please enter a valid email address.";
    if (!INSTAGRAM_RE.test(cleanInstagram(f.instagram)))
      e.instagram =
        "Enter your Instagram username using letters, numbers, dots or underscores.";
    if (f.businessName.trim().length < 2)
      e.businessName = "Please enter your business or brand name.";
    if (normalizeUrl(f.website) === null)
      e.website = "Please enter a valid website address, for example yourbrand.com.";
    const len = f.description.trim().length;
    if (len < 20) e.description = "Please describe your project in at least 20 characters.";
    else if (len > MAX_DESCRIPTION)
      e.description = `Please keep your description under ${MAX_DESCRIPTION} characters.`;
  }

  if (step === 3) {
    if (!f.date) e.date = "Please choose a date.";
    else if (f.date < isoDate(1)) e.date = "Please choose a date from tomorrow onward.";
    else if (f.date > isoDate(90)) e.date = "Please choose a date within the next 90 days.";
    if (!f.time) e.time = "Please choose a time.";
    if (!f.timezone) e.timezone = "Please choose your timezone.";
    if (!f.channel) e.channel = "Please choose how you want to send your request.";
  }

  if (step === 4 && !f.agreed) {
    e.agreed = "Please confirm to submit your request.";
  }

  return e;
}

/* ---------- Message generator ---------- */

function priceText(price: ReturnType<typeof getSelection>["price"]) {
  return price ? `${price.display} USD` : "";
}

export function buildEmailMessage(
  f: BookingForm,
  reference: string,
  catalog: BookingCatalog
) {
  const { service, plan, duration, price } = getSelection(f, catalog);
  const site = normalizeUrl(f.website);

  const subject = `Booking request ${reference}: ${service?.name} (${plan?.name})`;

  const body = [
    "Hello Apexgrowth,",
    "",
    "I would like to request the following service.",
    "",
    `Booking reference: ${reference}`,
    `Service: ${service?.name}`,
    `Package: ${plan?.name}`,
    `Duration: ${duration}`,
    `Total: ${priceText(price)}${price?.note ? ` (${price.note})` : ""}`,
    "",
    "My details",
    `Name: ${f.fullName.trim()}`,
    `Email: ${f.email.trim()}`,
    `Instagram: @${cleanInstagram(f.instagram)}`,
    `Business or brand: ${f.businessName.trim()}`,
    ...(site ? [`Website: ${site}`] : []),
    "",
    "About my project",
    f.description.trim(),
    "",
    "Preferred consultation",
    `Date: ${formatDate(f.date)}`,
    `Time: ${formatTime(f.time)} (${f.timezone})`,
    "",
    "I understand this is a request and is not confirmed until it is approved.",
    "",
    "Thank you,",
    f.fullName.trim(),
  ].join("\n");

  return { subject, body };
}

export function buildInstagramMessage(
  f: BookingForm,
  reference: string,
  catalog: BookingCatalog
) {
  const { service, plan, duration, price } = getSelection(f, catalog);
  const site = normalizeUrl(f.website);

  return [
    `Hi Apexgrowth! Booking request ${reference}`,
    `Service: ${service?.name} | ${plan?.name} | ${duration} | ${priceText(price)}`,
    `Name: ${f.fullName.trim()}`,
    `Instagram: @${cleanInstagram(f.instagram)}`,
    `Email: ${f.email.trim()}`,
    `Business: ${f.businessName.trim()}${site ? ` (${site})` : ""}`,
    `Project: ${f.description.trim()}`,
    `Consultation: ${formatDate(f.date)}, ${formatTime(f.time)} (${f.timezone})`,
    "This is a request, not a confirmed booking. Thank you!",
  ].join("\n");
}