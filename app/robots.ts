import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = "https://www." + "tanami360.com";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/proofcraft", "/smartform", "/tools", "/guides", "/pricing", "/about", "/legal", "/dashboard"],
        disallow: ["/admin", "/api/admin"],
      },
      {
        userAgent: ["Googlebot", "bingbot", "facebookexternalhit", "WhatsApp", "LinkedInBot", "Twitterbot"],
        allow: "/",
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}