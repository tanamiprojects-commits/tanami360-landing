import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "מסלולי התקשרות ופיתוח מערכות B2B | Tanami360 Studio",
  description: "מודל התקשרות שקוף לעסקים: פיתוח מערכות Turnkey בהתאמה אישית לפי אפיון ואבני דרך (עוסק פטור — פטור ממע״מ) ומסלול ניהול ותחזוקה מנוהל Pro.",
  alternates: { canonical: "https://www.tanami360.com/pricing" },
  openGraph: {
    title: "מסלולי התקשרות ופיתוח מערכות B2B | Tanami360 Studio",
    description: "מודל התקשרות שקוף לעסקים: פיתוח מערכות Turnkey בהתאמה אישית לפי אפיון ואבני דרך (עוסק פטור — פטור ממע״מ) ומסלול ניהול ותחזוקה מנוהל Pro.",
    url: "https://www.tanami360.com/pricing",
    siteName: "Tanami360 Studio",
    locale: "he_IL",
    type: "website",
  },
};

export default function SectionLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
  "@context": "https://schema.org",
  "@type": "OfferCatalog",
  "name": "Tanami360 Studio B2B Services & Plans",
  "url": "https://www.tanami360.com/pricing",
  "provider": { "@type": "Organization", "name": "Tanami360 Studio", "telephone": "+972-50-609-4445" }
};
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="sr-only">מסלולי התקשרות ופיתוח מערכות B2B ב-Tanami360 Studio: פיתוח מערכות Turnkey בהתאמה אישית לפי אפיון ואבני דרך (עוסק פטור — פטור ממע״מ) ומסלול ניהול ותחזוקה מנוהל Tanami360 Pro ב-79 ₪ לחודש.</div>
      {children}
    </>
  );
}