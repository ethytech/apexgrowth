import { Code2, CalendarDays, Users, Video, type LucideIcon } from "lucide-react";

export const services: {
  title: string;
  description: string;
  from: string;
  href: string;
  icon: LucideIcon;
}[] = [
  {
    title: "Video Editing",
    description: "Turn raw footage into polished short-form videos.",
    from: "From $15/week",
    href: "/services/social-media",
    icon: Video,
  },
  {
    title: "Social Media Engagement",
    description: "Grow your community with genuine, manual engagement.",
    from: "From $10/week",
    href: "/services/social-media",
    icon: Users,
  },
  {
    title: "Social Media Management",
    description: "Content planning, scheduling and community care.",
    from: "From $25/week",
    href: "/services/social-media",
    icon: CalendarDays,
  },
  {
    title: "Website Development",
    description: "Modern, fast and responsive websites for your business.",
    from: "From $129",
    href: "/services/website-development",
    icon: Code2,
  },
];

export const whyChoose = [
  { title: "Premium Quality", text: "Careful, polished work on every project." },
  { title: "On-Time Delivery", text: "Clear timelines agreed before we start." },
  { title: "Dedicated Support", text: "Direct communication from booking to delivery." },
];

// Edit these to match your real projects. Real screenshots come in Phase 2.
export const featuredProjects = [
  { title: "BERSERK", kind: "Fitness center website" },
  { title: "MK Hotel Hawassa", kind: "Hotel website" },
  { title: "PureSpace Cleaning", kind: "Cleaning service website" },
  { title: "Apexgrowth", kind: "Brand and website" },
];

export const pricingPreview = [
  {
    name: "Video Editing",
    plan: "Starter",
    price: "$15",
    unit: "/week",
    features: ["6 short-form videos weekly", "Captions and subtitles", "1 revision per video"],
  },
  {
    name: "Social Media Engagement",
    plan: "Starter",
    price: "$10",
    unit: "/week",
    features: ["Basic manual community interaction", "Relevant audience engagement", "No bots, ever"],
  },
  {
    name: "Website",
    plan: "Launch",
    price: "$129",
    unit: "",
    features: ["Up to 3 pages", "Responsive design", "Contact form and basic SEO"],
  },
  {
    name: "Website",
    plan: "Business",
    price: "$299",
    unit: "",
    features: ["Up to 7 pages", "Custom design", "Analytics and social integration"],
  },
];

export const processSteps = [
  { title: "Book a Service", text: "Choose what you need." },
  { title: "Pick a Package", text: "Select the right plan." },
  { title: "Share Details", text: "Tell us about your project." },
  { title: "We Get to Work", text: "We confirm and start." },
];

export type Testimonial = { quote: string; name: string; role: string };

// Leave empty until you have REAL client feedback. The section hides itself.
export const testimonials: Testimonial[] = [];

export const faqs = [
  {
    q: "How do I book a service?",
    a: "Open the Booking page, choose a service and package, enter your details and pick a consultation time. We review your request and confirm it once approved.",
  },
  {
    q: "Do you offer refunds?",
    a: "Refund terms depend on the service and are agreed before work starts. Ask us during your consultation.",
  },
  {
    q: "Can I get a custom package?",
    a: "Yes. Extra functionality and custom projects are quoted separately. Tell us what you need in the booking form.",
  },
  {
    q: "What are your working hours?",
    a: "Choose your timezone when you book and we will schedule your consultation at a time that suits you.",
  },
];