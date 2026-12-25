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
    priority: 0.85,
  }));

  return [
    { url: base, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${base}/tools`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${base}/pricing`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/legal`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    ...toolRoutes,
  ];
}