import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "האזור האישי וסביבת העבודה היומיומית | Tanami360 Studio",
  description: "האזור האישי של Tanami360 Studio: ניהול משימות יומי, פנקס טיוטות מקומי מאובטח וגישה מהירה לכל כלי העיבוד בדפדפן.",
  alternates: { canonical: "https://www.tanami360.com/dashboard" },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <><div className="sr-only">האזור האישי וסביבת העבודה היומיומית ב-Tanami360 Studio: רשימת משימות יומית, פנקס טיוטות מקומי מאובטח וגישה מהירה לכלי העיבוד בדפדפן.</div>
      {children}</>;
}