const siteUrl = (import.meta.env.PUBLIC_SITE_URL || "https://mubaan.online").replace(/\/+$/, "");
const phone = "+917591997674";
const phoneDisplay = "+91 75919 97674";
const whatsappUrl = `https://wa.me/${phone.slice(1)}`;
const email = "mubaan74@gmail.com";

export type ContactLink = { label: string; href: string };
export type FooterSocialLink = { label: string; href: string; iconPath: string; rel?: string };
export type LanguageSkill = { language: string; proficiency: string };
export type ImpactMetric = { value: string; label: string; detail: string };
export type Capability = { title: string; description: string; icon: string };

export type Profile = {
  name: string;
  roleTitle: string;
  headline: string;
  summary: string;
  location: string;
  siteUrl: string;
  resumePath: string;
  resumeDownloadName: string;
  email: string;
  phone: string;
  phoneDisplay: string;
  links: {
    whatsapp: string;
    email: string;
    instagram: string;
    instagramHandle: string;
    github: string;
    discord: string;
  };
  whatsappDisplay: string;
  whatsappUrl: string;
  instagram: ContactLink[];
  socialProfiles: ContactLink[];
  footerSocials: FooterSocialLink[];
  primaryCtas: ContactLink[];
  languages: LanguageSkill[];
  impactMetrics: ImpactMetric[];
  capabilities: Capability[];
  finalCta: { title: string; description: string };
  aboutNarrative: string[];
};

export const profile: Profile = {
  name: "Muhammed Mubashir V",
  roleTitle: "Digital Marketing Manager & AI Expert",
  headline: "Digital Marketing · Creative Design · Web Apps · AI Automation",
  summary:
    "I combine AI, software, design, and marketing to build practical systems for businesses. My work spans performance campaigns, brand ecosystems, web platforms, and automation. I’m based in Kerala, India, and open to digital transformation opportunities.",
  location: "Kerala, India",
  siteUrl,
  resumePath: "/Muhammed_Mubashir_V.pdf",
  resumeDownloadName: "Muhammed_Mubashir_V.pdf",
  email,
  phone,
  phoneDisplay,
  links: {
    whatsapp: whatsappUrl,
    email: `mailto:${email}`,
    instagram: "https://instagram.com/mubaa.n",
    instagramHandle: "@mubaa.n",
    github: "https://github.com/mubaangpt-ux",
    discord: "https://discord.com/users/1432313008050405462",
  },
  whatsappDisplay: phoneDisplay,
  whatsappUrl,
  instagram: [{ label: "@mubaa.n", href: "https://instagram.com/mubaa.n" }],
  socialProfiles: [
    { label: "Instagram", href: "https://instagram.com/mubaa.n" },
    { label: "GitHub", href: "https://github.com/mubaangpt-ux" },
    { label: "Discord", href: "https://discord.com/users/1432313008050405462" },
  ],
  footerSocials: [
    { label: "Instagram", href: "https://instagram.com/mubaa.n", iconPath: "/media/v1/social-instagram.webp", rel: "noreferrer me" },
    { label: "WhatsApp", href: whatsappUrl, iconPath: "/media/v1/social-whatsapp.webp", rel: "noreferrer" },
    { label: "GitHub", href: "https://github.com/mubaangpt-ux", iconPath: "/social/github.svg", rel: "noreferrer" },
    { label: "Discord", href: "https://discord.com/users/1432313008050405462", iconPath: "/media/v1/social-discord.webp", rel: "noreferrer" },
  ],
  primaryCtas: [
    { label: "Message on WhatsApp", href: whatsappUrl },
    { label: "Send Email", href: `mailto:${email}` },
  ],
  languages: [
    { language: "English", proficiency: "Fluent" },
    { language: "Hindi", proficiency: "Fluent" },
    { language: "Arabic", proficiency: "Read & Write" },
    { language: "Malayalam", proficiency: "Native" },
  ],
  impactMetrics: [
    {
      value: "600+",
      label: "Verified Leads",
      detail: "Generated in six months for bluemark Real Estate Dubai.",
    },
    { value: "+2,000", label: "Monthly Visitors", detail: "Added through SEO and content optimization for CEE YEM." },
    { value: "6", label: "Al Ameen Brands", detail: "Managed across passenger transport, car rental, and automotive services." },
    { value: "4+", label: "Years of Experience", detail: "Digital marketing, creative production, and web systems." },
  ],
  capabilities: [
    {
      title: "Growth & Performance",
      description:
        "Full-funnel Meta and Google campaign architecture with creative testing loops, segmented audience strategy, and CPL optimization.",
      icon: "\u25c8",
    },
    {
      title: "Tracking & Analytics",
      description: "Pixel and event mapping, UTM governance, lead-quality diagnostics, and executive-ready reporting dashboards.",
      icon: "\u25ce",
    },
    {
      title: "Web Systems",
      description: "WordPress and landing systems engineered for speed, clarity, lead qualification, and campaign traffic conversion.",
      icon: "\u2b21",
    },
    {
      title: "Content & Creative",
      description: "Video production, reels, brand kits, and creative pipelines from brief to final asset at operational speed.",
      icon: "\u25d0",
    },
    {
      title: "Digital Operations",
      description: "Cross-brand governance, playbooks, SOP frameworks, and multi-team reporting standards that sustain quality at scale.",
      icon: "\u2b22",
    },
    {
      title: "Engineering & Systems",
      description: "Full-stack implementation across React, Astro, and TypeScript with custom WordPress plugin logic, MySQL systems, and production-grade UI.",
      icon: "\u2736",
    },
  ],
  finalCta: {
    title: "Ready to build a predictable growth system?",
    description: "Share your funnel goals and current blockers. I return a focused rollout plan within 24 hours.",
  },
  aboutNarrative: [
    "I work at the intersection of digital operations, performance marketing, and content systems for businesses that demand reliable outcomes and clean execution.",
    "My approach: build practical systems first, including lead funnels, creative pipelines, tracking frameworks, and reporting standards, then iterate based on real signal.",
    "I’m based in Kerala, India. My work in Dubai includes real estate lead generation, multi-brand digital operations, and AI-led transformation for transport and automotive businesses.",
  ],
};
