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
  }));

  return [
    { url: base, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${base}/tools`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${base}/guides`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${base}/smartform`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/proofcraft`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/pricing`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${base}/legal`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    ...toolRoutes,
  ];
}