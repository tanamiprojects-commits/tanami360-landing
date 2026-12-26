import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "מרכז הידע והמדריכים לעסקים ולעבודה עם מסמכים | Tanami360 Studio",
  description: "מדריכים מעשיים בעברית: איך למלא טופס 101 במחשב, איחוד קובצי PDF ללא העלאה לשרת, ואבטחת מידע לעסקים בישראל.",
  alternates: { canonical: "https://www.tanami360.com/guides" },
};

export default function GuidesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}