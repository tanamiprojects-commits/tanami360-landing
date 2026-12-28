export const TANAMI_BRAND = {
  name: "Tanami360",
  studioName: "Tanami360 Studio",
  shortName: "T360",
  taglineHe: "פיתוח מערכות AI, פלטפורמות עסקיות וכלים חכמים לשימוש יומיומי — 100% פרטיות בדפדפן",
  taglineEn: "AI Platforms, Business Systems & Free Client-Side Smart Tools",
  domain: "https://tanami360.com",
  studioUrl: "https://tanami360.com",
  smartFormUrl: "https://tanami360.com",
  proofCraftUrl: "https://tanami360.com",
  supportLink: "/pricing",
  supportEmail: "support@tanami360.com",
  contactTelegram: "https://t.me",
  location: "הרצליה, ישראל",
  copyrightYear: 2026,
  logoPath: "/brand/tanami360_main_logo.png",
  faviconPath: "/favicon.ico",
  ogImagePath: "/brand/tanami360_home_hero.jpg",
  theme: {
    backgroundHex: "#070B14",
    surfaceHex: "#0F172A",
    primaryAccentHex: "#6366F1",
    secondaryAccentHex: "#10B981",
  },
} as const;

export type BrandConfig = typeof TANAMI_BRAND;