import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "אודות Tanami360 Studio | בית תוכנה, מערכות AI ומשרדים אחוריים לעסקים",
  description: "Tanami360 Studio (עוסק פטור רשום בישראל, אזור הרצליה) בניהול Tanami360 Studio: אפיון ופיתוח מערכות AI, פלטפורמות SaaS ומשרדים אחוריים לעסקים.",
  alternates: { canonical: "https://www.tanami360.com/about" },
  openGraph: {
    title: "אודות Tanami360 Studio | בית תוכנה, מערכות AI ומשרדים אחוריים לעסקים",
    description: "Tanami360 Studio (עוסק פטור רשום בישראל, אזור הרצליה) בניהול Tanami360 Studio: אפיון ופיתוח מערכות AI, פלטפורמות SaaS ומשרדים אחוריים לעסקים.",
    url: "https://www.tanami360.com/about",
    siteName: "Tanami360 Studio",
    locale: "he_IL",
    type: "website",
  },
};

export default function SectionLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Tanami360 Studio",
  "legalName": "Tanami360 Studio (עוסק פטור רשום בישראל)",
  "url": "https://www.tanami360.com/about",
  "founder": { "@type": "Person", "name": "Tanami360 Studio" },
  "address": { "@type": "PostalAddress", "addressLocality": "הרצליה", "addressCountry": "IL" },
  "telephone": "+972-50-609-4445",
  "email": "contact@tanami360.com"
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