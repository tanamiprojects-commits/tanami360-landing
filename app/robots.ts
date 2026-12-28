import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/tools", "/tools/", "/smartform", "/proofcraft", "/guides", "/about", "/pricing", "/legal", "/privacy", "/terms"],
        disallow: ["/admin", "/dashboard", "/login", "/signup", "/api/"],
      },
    ],
    sitemap: "https://https://https://https://tanami360.com" + "/sitemap.xml",
  };
}