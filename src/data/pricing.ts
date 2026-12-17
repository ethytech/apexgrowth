export type MaintenancePlan = {
  id: string;
  name: string;
  monthly: number;
  features: string[];
};

export const maintenancePlans: MaintenancePlan[] = [
  {
    id: "essential",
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
    id: "business",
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
    id: "premium",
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
];

export const maintenanceLimits = [
  "A small update is a text change, image swap or link fix. New pages, new features and redesigns are quoted separately.",
  "Domain, hosting and paid third-party costs are separate costs, where applicable.",
  "Unused updates do not roll over to the next month.",
];