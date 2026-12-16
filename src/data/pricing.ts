export type Plan = {
  id: string;
  name: string;
  weekly: number;
  fourWeeks: number;
  features: string[];
  recommended?: boolean;
};

export type SocialService = {
  id: string;
  name: string;
  summary: string;
  plans: Plan[];
  terms: string[];
};

export type WebsitePlan = {
  id: string;
  name: string;
  price: number;
  startsAt?: boolean;
  features: string[];
  recommended?: boolean;
};

export type MaintenancePlan = {
  id: string;
  name: string;
  monthly: number;
  features: string[];
};

export const socialServices: SocialService[] = [
  {
    id: "video-editing",
    name: "Video Editing",
    summary: "Turn your raw footage into polished short-form videos.",
    plans: [
      {
        id: "starter",
        name: "Starter",
        weekly: 15,
        fourWeeks: 60,
        features: [
          "6 short-form videos weekly",
          "Basic professional editing",
          "Captions and subtitles",
          "Music and transitions",
          "1 revision per video",
        ],
      },
      {
        id: "growth",
        name: "Growth",
        weekly: 30,
        fourWeeks: 120,
        recommended: true,
        features: [
          "10 short-form videos weekly",
          "Advanced editing",
          "Animated captions",
          "Better storytelling and hooks",
          "2 revisions per video",
        ],
      },
      {
        id: "elite",
        name: "Elite",
        weekly: 55,
        fourWeeks: 220,
        features: [
          "16 short-form videos weekly",
          "Premium editing",
          "Motion graphics",
          "Content planning",
          "Platform-specific formatting",
          "2 revisions per video",
        ],
      },
    ],
    terms: [
      "You provide the original footage. We edit it; we do not shoot or source footage.",
      "Short-form means finished vertical videos (9:16) of up to 60 seconds each. Longer videos are quoted separately.",
      "Basic editing covers cuts, captions, music and transitions. Advanced and premium editing add animated captions, stronger hooks and motion graphics.",
      "Send your footage at the start of each week so videos can be delivered within that week.",
    ],
  },
  {
    id: "engagement",
    name: "Social Media Engagement",
    summary: "Manual community interaction that helps your content get noticed by the right people.",
    plans: [
      {
        id: "starter",
        name: "Starter",
        weekly: 10,
        fourWeeks: 40,
        features: [
          "Basic manual community interaction",
          "Relevant audience engagement",
          "50+ likes and 50+ comments, no reposts",
          "Basic account activity",
          "Applies to up to 7 videos per week",
        ],
      },
      {
        id: "growth",
        name: "Growth",
        weekly: 20,
        fourWeeks: 80,
        recommended: true,
        features: [
          "Consistent community interaction",
          "Comment engagement",
          "100+ likes, 100+ comments, 50+ reposts and 50+ follows weekly",
          "Audience research",
          "Regular account activity",
          "Applies to up to 7 videos per week",
        ],
      },
      {
        id: "elite",
        name: "Elite",
        weekly: 35,
        fourWeeks: 140,
        features: [
          "Dedicated engagement routine",
          "Community interaction",
          "Audience insights",
          "200+ likes, 100+ genuine comments and 100+ reposts",
          "Weekly performance summary",
          "Applies to up to 10 videos per week",
        ],
      },
    ],
    terms: [
      "All engagement is done manually. No bots, no fake followers and no artificial engagement.",
      "We do not guarantee follower growth, reach, sales or any specific result.",
      "Your account must be public and posting regularly for engagement to be applied.",
    ],
  },
  {
    id: "management",
    name: "Social Media Management",
    summary: "Content planning, scheduling and community care, handled for you.",
    plans: [
      {
        id: "starter",
        name: "Starter",
        weekly: 25,
        fourWeeks: 100,
        features: [
          "1 social media platform",
          "4 posts weekly",
          "Basic content calendar",
          "Captions",
          "Scheduling",
        ],
      },
      {
        id: "growth",
        name: "Growth",
        weekly: 45,
        fourWeeks: 180,
        recommended: true,
        features: [
          "2 platforms",
          "7 posts weekly",
          "Content calendar",
          "Captions and scheduling",
          "Basic community management",
        ],
      },
      {
        id: "elite",
        name: "Elite",
        weekly: 75,
        fourWeeks: 300,
        features: [
          "Up to 3 platforms",
          "10+ posts weekly",
          "Content planning",
          "Captions and scheduling",
          "Community management",
          "Monthly reporting",
        ],
      },
    ],
    terms: [
      "Content formats: images, carousels, short videos and text posts, built from the photos, footage, logos and brand colors you provide.",
      "Community management means replying to comments and messages during agreed hours. It does not include crisis handling or paid ad management.",
      "You approve the content calendar before posts go live and give us access through each platform's official admin tools. Never share your password.",
    ],
  },
];

export const websitePlans: WebsitePlan[] = [
  {
    id: "launch",
    name: "Launch",
    price: 129,
    features: [
      "Up to 3 pages",
      "Responsive design",
      "Contact form",
      "Basic SEO",
      "Deployment assistance",
    ],
  },
  {
    id: "business",
    name: "Business",
    price: 299,
    recommended: true,
    features: [
      "Up to 7 pages",
      "Custom design",
      "Contact and inquiry forms",
      "Basic SEO",
      "Analytics",
      "Social media integration",
      "Deployment",
    ],
  },
  {
    id: "elite",
    name: "Elite",
    price: 599,
    startsAt: true,
    features: [
      "Custom website architecture",
      "Advanced functionality",
      "Booking system where required",
      "Admin dashboard where required",
      "Database integration",
      "Authentication where required",
      "Testing and deployment",
    ],
  },
];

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
  "Domain, hosting and paid third-party tools are separate costs, where applicable.",
  "Unused updates do not roll over to the next month.",
];