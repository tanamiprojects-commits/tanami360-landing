import type { Metadata } from "next";
import SmartToolsWorkspace from "@/components/tanami/SmartToolsWorkspace";

export const metadata: Metadata = {
  title: "אולר הכלים החכמים בחינם | Tanami360 Studio — PDF, תמונות, וידאו ו-AI",
  description: "כלים מקצועיים בחינם לשימוש יומיומי ישירות בדפדפן: איחוד ופיצול PDF, כיווץ תמונות WebP, הקטנת וידאו וחילוץ MP3. 100% פרטיות ללא העלאת קבצים לשרת.",
};

export default function ToolsHubPage() {
  return <SmartToolsWorkspace />;
}