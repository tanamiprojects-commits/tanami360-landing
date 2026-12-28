import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "אולר כלי עיבוד מקומי בדפדפן (PDF, מדיה, תמונות) | Tanami360 Studio",
  description: "כלי עבודה חינמיים בעברית הפועלים 100% מקומית בדפדפן (Zero-Server Upload): איחוד ופיצול PDF, כיווץ וידאו ואודיו והמרת תמונות ל-WebP.",
  alternates: { canonical: "https://www.tanami360.com/tools" },
  openGraph: {
    title: "אולר כלי עיבוד מקומי בדפדפן (PDF, מדיה, תמונות) | Tanami360 Studio",
    description: "כלי עבודה חינמיים בעברית הפועלים 100% מקומית בדפדפן (Zero-Server Upload): איחוד ופיצול PDF, כיווץ וידאו ואודיו והמרת תמונות ל-WebP.",
    url: "https://www.tanami360.com/tools",
    siteName: "Tanami360 Studio",
    locale: "he_IL",
    type: "website", images: [{ url: "https://tanami360.com", width: 1200, height: 630 }],
  },
};

export default function SectionLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "Tanami360 Privacy-First Local Tools",
  "applicationCategory": "BusinessApplication",
  "operatingSystem": "Web Browser",
  "url": "https://www.tanami360.com/tools",
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "ILS" }
};
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}