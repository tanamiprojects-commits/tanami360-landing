import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "תנאי שימוש, מדיניות פרטיות והצהרת נגישות | Tanami360 Studio",
  description: "מרכז שקיפות משפטי של Tanami360 Studio: תנאי שימוש, מדיניות פרטיות לפי תיקון 13 ו-GDPR, מדיניות ביטול עסקה והצהרת נגישות (תקן 5568).",
  alternates: { canonical: "https://www.tanami360.com/legal" },
  openGraph: {
    title: "תנאי שימוש, מדיניות פרטיות והצהרת נגישות | Tanami360 Studio",
    description: "מרכז שקיפות משפטי של Tanami360 Studio: תנאי שימוש, מדיניות פרטיות לפי תיקון 13 ו-GDPR, מדיניות ביטול עסקה והצהרת נגישות (תקן 5568).",
    url: "https://www.tanami360.com/legal",
    siteName: "Tanami360 Studio",
    locale: "he_IL",
    type: "website",
  },
};

export default function SectionLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "name": "תנאי שימוש, מדיניות פרטיות והצהרת נגישות - Tanami360 Studio",
  "url": "https://www.tanami360.com/legal",
  "publisher": { "@type": "Organization", "name": "Tanami360 Studio", "email": "contact@tanami360.com" }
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