import type { MetadataRoute } from "next";
import { TANAMI_BRAND } from "@/lib/tanami/brand-config";
import { TANAMI_TOOLS } from "@/lib/tanami/tools-registry";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = TANAMI_BRAND.domain;
  const now = new Date();
  const toolRoutes: MetadataRoute.Sitemap = TANAMI_TOOLS.map((t) => ({
    url: `${base}/tools/${t.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.9,
    images: [`${base}/brand/module-tools.webp`],
  }));

  return [
    {
      url: base,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
      images: [`${base}/brand/tanami360_main_logo.png`, `${base}/brand/tanami360_home_hero.jpg`],
    },
    {
      url: `${base}/tools`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.95,
      images: [`${base}/brand/module-tools.webp`],
    },
    {
      url: `${base}/smartform`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
      images: [`${base}/brand/tanami360_platforms.jpg`],
    },
    {
      url: `${base}/proofcraft`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
      images: [`${base}/brand/tanami360_platforms.jpg`],
    },
    { url: `${base}/flow`, lastModified: now, changeFrequency: "daily", priority: 0.95, images: [`${base}/brand/flow-arcade-hero.webp`] },
    { url: `${base}/vault`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${base}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/guides`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${base}/pricing`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${base}/legal`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    ...toolRoutes,
  ];
}