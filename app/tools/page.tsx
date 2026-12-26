import type { Metadata } from "next";
import SmartToolsWorkspace from "@/components/tanami/SmartToolsWorkspace";

export const metadata: Metadata = {
  title: "אולר הכלים החכמים בחינם | Tanami360 Studio",
  description: "כלים מקצועיים בחינם לשימוש יומיומי ישירות בדפדפן: איחוד ופיצול PDF, כיווץ תמונות WebP, הקטנת וידאו וחילוץ MP3.",
  alternates: { canonical: "https://tanami360.com" },
};

export default function ToolsHubPage() {
  return <SmartToolsWorkspace />;
}