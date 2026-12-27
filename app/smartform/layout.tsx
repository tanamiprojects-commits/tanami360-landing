import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "SmartForm AI — מילוי טפסים בעברית על גבי PDF וחתימה דיגיטלית | Tanami360",
  description: "מערכת SmartForm AI למילוי טפסים רשמיים בעברית (RTL) על גבי ה-PDF המקורי, הוספת חתימה דיגיטלית, מחולל קורות חיים ומרכז זכויות ורשויות — 100% בדפדפן.",
  alternates: { canonical: "https://www.tanami360.com/smartform" },
  openGraph: {
    title: "SmartForm AI — מילוי טפסים בעברית על גבי PDF וחתימה דיגיטלית | Tanami360",
    description: "מערכת SmartForm AI למילוי טפסים רשמיים בעברית (RTL) על גבי ה-PDF המקורי, הוספת חתימה דיגיטלית, מחולל קורות חיים ומרכז זכויות ורשויות — 100% בדפדפן.",
    url: "https://www.tanami360.com/smartform",
    siteName: "Tanami360 Studio",
    locale: "he_IL",
    type: "website",
  },
};

export default function SectionLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "SmartForm AI",
  "applicationCategory": "ProductivityApplication",
  "operatingSystem": "Web Browser",
  "url": "https://www.tanami360.com/smartform",
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "ILS" }
};
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="sr-only">SmartForm AI מבית Tanami360 Studio: מילוי טפסים רשמיים בעברית מימין לשמאל על גבי PDF ותמונה, מחולל קורות חיים מקצועי, מרכז זכויות ורשויות 2026 ופד חתימה דיגיטלית — 100% עיבוד מקומי בדפדפן ללא העלאה לשרת.</div>
      {children}
    </>
  );
}