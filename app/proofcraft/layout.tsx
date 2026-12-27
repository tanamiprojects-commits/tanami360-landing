import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "ProofCraft OS — הנדסת הקשר וכספת Zero-Knowledge מוצפנת | Tanami360",
  description: "סביבת עבודה לאריזת הקשר הנדסי לפרומפטים וכספת מוצפנת בשיטת Zero-Knowledge (AES-GCM) בדפדפן.",
  alternates: { canonical: "https://www.tanami360.com/proofcraft" },
  openGraph: {
    title: "ProofCraft OS — הנדסת הקשר וכספת Zero-Knowledge מוצפנת | Tanami360",
    description: "סביבת עבודה לאריזת הקשר הנדסי לפרומפטים וכספת מוצפנת בשיטת Zero-Knowledge (AES-GCM) בדפדפן.",
    url: "https://www.tanami360.com/proofcraft",
    siteName: "Tanami360 Studio",
    locale: "he_IL",
    type: "website",
  },
};

export default function SectionLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "ProofCraft OS",
  "applicationCategory": "DeveloperApplication",
  "operatingSystem": "Web Browser",
  "url": "https://www.tanami360.com/proofcraft",
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "ILS" }
};
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="sr-only">ProofCraft OS מבית Tanami360 Studio: סטודיו הנדסת הקשר ב-3 תחנות, ספריית פרומפטים ותבניות, כספת מוצפנת Zero-Knowledge AES-256 בדפדפן, תיק קישורים שיתופיים להכנסות, פרופיל עסקי ותיק עבודות, אקדמיית אבטחה וגיבוי וארגז כלי פיתוח ב-6 שלבים.</div>
      {children}
    </>
  );
}