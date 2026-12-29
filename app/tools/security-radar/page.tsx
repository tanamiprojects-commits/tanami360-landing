import type { Metadata } from "next";
import { StudioTopBar, StudioLegalFooter } from "@/components/tanami/StudioChrome";
import SecurityRadarStudio from "@/components/tanami/SecurityRadarStudio";

export const metadata: Metadata = {
  title: "רדאר אבטחת אתרים חי (A+) | Tanami360 Security Radar",
  description: "בדוק בזמן אמת את חוסן האבטחה, ההצפנה והפרטיות של כל אתר ברשת או של דפי Tanami360 Studio וקבל תעודת אימות מעוצבת.",
};

export default function SecurityRadarPage() {
  return (
    <div dir="rtl" className="min-h-screen bg-slate-950 text-white flex flex-col">
      <StudioTopBar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-4xl font-black bg-gradient-to-l from-emerald-400 via-sky-300 to-indigo-300 bg-clip-text text-transparent">
            Tanami360 Security Radar — סורק אבטחה חי לכל אתר
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            הזן כל כתובת URL ברשת או בחר עמוד מתוך המותג כדי לבדוק 8 שכבות הגנה קריטיות בשפה ברורה ופשוטה, ולקבל תעודת אבטחה רשמית להורדה ולשיתוף.
          </p>
        </div>
        <SecurityRadarStudio />
      </main>
      <StudioLegalFooter />
    </div>
  );
}