import type { MetadataRoute } from "next";
import { TANAMI_BRAND } from "@/lib/tanami/brand-config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin", "/dashboard", "/api"] },
    ],
    sitemap: `${TANAMI_BRAND.domain}/sitemap.xml`,
  };
}