export type ExperienceItem = {
  role: string;
  company: string;
  location: string;
  period: string;
  impact: string[];
  website?: string;
};

export const experience: ExperienceItem[] = [
  {
    role: "Digital Marketing Manager & AI Expert",
    company: "Al Ameen Group of Companies",
    location: "Dubai, UAE",
    period: "June 2026 – December 2026",
    website: "https://alameengroup.ae/",
    impact: [
      "Led digital marketing, brand transformation, creative direction, and technology adoption across passenger and school transport, coaches, limousine, rental, and automotive services.",
      "Managed work for Al Ameen Group, AAT Transport, AAT Limousine, AAT Tires & Auto Garage, AAT Rent a Car, and AAT Car Wash.",
      "Developed brand kits, bilingual-ready posters, carousels, reels, and templates alongside websites, web apps, and customer-facing experiences.",
      "Built a centralized content studio, AI video and editing tools, and AI agents for ideation, production, scheduling, and publishing across the group.",
    ],
  },
  {
    role: "Digital Operations & Growth Manager (Multi-Company Portfolio)",
    company: "180 Degree, Raslan Building Contracting L.L.C. & Raslan",
    location: "Dubai, UAE",
    period: "2025 – 2026",
    impact: [
      "Managed websites, social channels, paid campaigns, creatives, tracking, and reporting for UAE B2B and B2C brands.",
      "Optimized WordPress and Elementor service pages, landing pages, user flows, and lead funnels. Managed Meta audiences, creative testing, budgets, CPL, CPR, and lead quality.",
      "Implemented tracking pixels, tags, form events, and UTMs. Produced English and Arabic campaign materials in Canva Pro and Adobe Creative Cloud.",
      "Built the 180 Degree meal planner and menu system as a custom WordPress plugin with MySQL tables, client and kitchen/admin workflows, and mobile layouts. Improved week navigation, saved plans, and profile loading.",
      "Created branded templates, website updates, lead campaigns, and conversion tracking for Raslan Building Contracting’s construction, renovation, and fit-out services.",
      "Built Raslan’s reels-first content system with scripts, shoot plans, calendars, Canva layouts, Premiere Pro edits, and measurement for Meta and TikTok Ads.",
    ],
  },
  {
    role: "Digital Marketing Manager",
    company: "bluemark. Real Estate Dubai",
    location: "Dubai, UAE",
    period: "2024 – 2025",
    impact: [
      "Ran Meta campaigns for Dubai luxury off-plan projects, targeting UAE, UK, and India audiences through custom, lookalike, and interest groups.",
      "Designed conversion-oriented landing pages and lead forms.",
      "Generated 600+ verified quality leads in 6 months.",
      "Produced ad reels and 3D walkthrough-style content.",
      "Automated lead delivery to sales teams through Google Sheets.",
      "Built funnels from awareness to conversion with WhatsApp integration.",
    ],
  },
  {
    role: "Digital Marketing Executive",
    company: "CEE YEM Oil Co. Industry",
    location: "Kerala, India",
    period: "2023 – 2024",
    impact: [
      "Improved website UX and SEO performance.",
      "Increased website traffic by 2,000+ visitors per month through SEO and content.",
      "Ran lead-generation campaigns on Meta and Google. Used Google Analytics, Google Ads, and Search Console to measure and refine performance.",
      "Grew social engagement and executed email marketing programs.",
    ],
  },
  {
    role: "Digital Marketing Intern",
    company: "Quad Cubes",
    location: "Kerala, India",
    period: "2022 – 2023",
    impact: [
      "Supported campaign execution and content operations.",
      "Assisted with reporting routines and analytics basics.",
      "Helped maintain publishing consistency across channels.",
    ],
  },
];
