import type { Metadata } from "next";
import SmartToolsWorkspace from "@/components/tanami/SmartToolsWorkspace";

export const metadata: Metadata = {
  title: "Tanami360 | אולר הכלים החכמים בחינם, ייעוץ ופיתוח מערכות AI",
  description: "הבית של Tanami360: כלים חינמיים לעיבוד PDF, תמונות ווידאו 100% בדפדפן, לצד ייעוץ, אפיון ופיתוח פלטפורמות AI ומשרדים אחוריים מותאמים אישית.",
  alternates: { canonical: "https://https://https://tanami360.com" },
};

export default function UnifiedBrandHomePage() {
  return <SmartToolsWorkspace />;
}