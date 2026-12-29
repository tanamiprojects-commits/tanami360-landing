import { BrandAuthoritySection } from "@/components/tanami/BrandAuthoritySection";

export const metadata = {
  title: "יצירת קשר ותיאום ייעוץ | Tanami360 Studio",
  description: "פנייה ישירה לתיאום ייעוץ, אפיון טכנולוגי, פיתוח כלים חכמים והקמת משרד אחורי ב-Tanami360 Studio.",
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">יצירת קשר ותיאום ייעוץ</h1>
          <p className="text-slate-400 text-sm sm:text-base">
            בחר מסלול פעולה או שלח פנייה ישירה לצוות Tanami360 Studio ונחזור אליך בהקדם.
          </p>
        </div>
        <BrandAuthoritySection />
      </div>
    </main>
  );
}