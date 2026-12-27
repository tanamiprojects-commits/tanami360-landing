import type { Metadata } from "next";
import SmartToolsWorkspace from "@/components/tanami/SmartToolsWorkspace";

export const metadata: Metadata = {
  title: "אולר הכלים החכמים בחינם (100% בדפדפן) — PDF, תמונות, וידאו וגיבוי חכם",
  description: "סביבת הכלים החינמית של Tanami360 Studio: איחוד ודחיסת PDF, אופטימיזציית תמונות, כיווץ וידאו ומרכז גיבוי חכם (SHA-256) 100% מקומית בדפדפן ללא העלאת קבצים לשרת.",
};

export default function ToolsHubPage() {
  return <SmartToolsWorkspace />;
}