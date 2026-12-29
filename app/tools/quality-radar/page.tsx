import type { Metadata } from "next";
import { StudioTopBar, StudioLegalFooter } from "@/components/tanami/StudioChrome";
import QualityRadarStudio from "@/components/tanami/QualityRadarStudio";

export const metadata: Metadata = {
  title: "רדאר איכות, SEO והנגשת אתרים (A+) | Tanami360 Quality Radar",
  description: "סורק איכות חי לכל אתר ודף נחיתה: בדיקת מהירות, תקינות דפדפן, הנגשת RTL, תגיות SEO והנפקת תעודת אימות רשמית להורדה ולשיתוף.",
};

export default function QualityRadarPage() {
  return (
    <div dir="rtl" className="min-h-screen bg-slate-950 text-white flex flex-col">
      <StudioTopBar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-4xl font-black bg-gradient-to-l from-emerald-400 via-sky-300 to-indigo-300 bg-clip-text text-transparent">
            Tanami360 Quality Radar — סורק איכות, SEO והנגשת אתרים
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            בדוק בזמן אמת את איכות האתר שלך, תקינות התצוגה בעברית, מהירות השרת ותאימות הדפדפן — והורד תעודת אימות רשמית חתומה לשיתוף.
          </p>
        </div>
        <QualityRadarStudio />
      </main>
      <StudioLegalFooter />
    </div>
  );
}