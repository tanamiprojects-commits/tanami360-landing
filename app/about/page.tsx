import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "אודות הסטודיו, ארכיטקטורת אבטחה (Zero-Server Upload) ועוסק פטור",
  description: "הכירו את Tanami360 Studio מבית Tanami360 Studio: פיתוח מערכות AI, כלי עיבוד מקומיים 100% בדפדפן, כספת AES-256 ומשרדים אחוריים לעסקים בישראל (עוסק פטור — 0% מע\"מ).",
};
import SocialProofHub from "@/components/tanami/SocialProofHub";
import Link from "next/link";
import { ShieldCheck, Cpu, Layers, Building2, Mail, Phone, MapPin, CheckCircle2, Code2, Lock, FileCheck2 } from "lucide-react";
import { StudioTopBar, StudioLegalFooter } from "@/components/tanami/StudioChrome";


export default function AboutPage() {
  return (
    <div dir="rtl" className="min-h-screen bg-[#070B14] text-slate-200">
      <StudioTopBar />
      <main className="max-w-5xl mx-auto py-12 px-4 sm:px-6 space-y-10">
        <div className="border-b border-slate-800 pb-6">
          <span className="text-xs font-bold text-sky-400">Tanami360 Studio · ישות עסקית רשומה בישראל · אזור הרצליה</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-1.5">אודות הסטודיו, המייסד והתשתית ההנדסית</h1>
          <p className="text-sm sm:text-base text-slate-400 mt-2 max-w-3xl">
            פיתוח מערכות תוכנה מותאמות אישית, אוטומציות עסקיות וכלי עיבוד מאובטחים — בסטנדרט הנדסי שקוף, מדיד ומוכח בשטח.
          </p>
        </div>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-slate-900/70 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-amber-400" /> המיקוד העסקי וההנדסי שלנו
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              <strong>Tanami360 Studio</strong> הוקם ומנוהל על ידי <strong>Tanami360 Studio</strong> (אזור הרצליה) כסטודיו בוטיק להנדסת תוכנה ופיתוח מערכות AI לעסקים, יזמים וארגונים.
            </p>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              במקום להסתפק בהבטחות שיווקיות, בנינו תשתית טכנולוגית חיה המדגימה בפועל את איכות הביצוע שלנו: מנועי עיבוד מקומיים בדפדפן (Client-Side WASM/PDF) הפועלים באפס העלאה לשרת, לצד מערכות ניהול ארגוניות מלאות בענן מאובטח.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-4">
                <div className="text-lg font-extrabold text-emerald-400">100%</div>
                <div className="text-xs text-slate-400 mt-0.5">עיבוד מקומי בדפדפן ללא שליחת קבצים לשרת</div>
              </div>
              <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-4">
                <div className="text-lg font-extrabold text-sky-400">RLS + TLS 1.3</div>
                <div className="text-xs text-slate-400 mt-0.5">בידוד נתונים מלא והצפנה מקצה לקצה</div>
              </div>
              <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-4">
                <div className="text-lg font-extrabold text-amber-400">Turnkey</div>
                <div className="text-xs text-slate-400 mt-0.5">בעלות מלאה של הלקוח על הקוד ומסד הנתונים</div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/70 border border-sky-500/25 rounded-3xl p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-white">פרטי ישות ושקיפות עסקית</h2>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300">
                <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" /> <span><strong>שם העסק הרשום:</strong> Tanami360 Studio (עוסק פטור רשום בישראל)</span></li>
                <li className="flex items-start gap-2"><Code2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" /> <span><strong>מייסד ומפתח ראשי:</strong> Tanami360 Studio</span></li>
                <li className="flex items-start gap-2"><MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" /> <span><strong>פעילות:</strong> אזור הרצליה, ישראל (פגישות פרונטליות ומקוונות)</span></li>
                <li className="flex items-start gap-2"><Phone className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" /> <span><strong>טלפון / WhatsApp:</strong> <a href="tel:+972506094445" dir="ltr" className="text-sky-400 underline">050-609-4445</a></span></li>
                <li className="flex items-start gap-2"><Mail className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" /> <span><strong>דוא״ל עסקי:</strong> <a href="mailto:contact@tanami360.com" className="text-sky-400 underline">contact@tanami360.com</a></span></li>
              </ul>
            </div>
            <div className="pt-3 border-t border-slate-800 flex flex-col gap-2">
              <a href="https://github.com/tanamiprojects-commits" target="_blank" rel="noopener noreferrer" className="w-full text-center px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white transition">
                פרופיל המפתח הרשמי ב-GitHub ↗
              </a>
              <Link href="/legal" className="w-full text-center px-4 py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition">
                תקנון, פרטיות והצהרת נגישות
              </Link>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-white">מערכות ליבה בארכיטקטורה המאוחדת (Live Production)</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-2">
              <Cpu className="w-6 h-6 text-sky-400" />
              <h3 className="font-bold text-white">SmartForm AI</h3>
              <p className="text-xs text-slate-400 leading-relaxed">מערכת למילוי טפסים רשמיים בעברית (RTL) על גבי ה-PDF המקורי, חתימה דיגיטלית, מחולל קורות חיים ומרכז זכויות ורשויות.</p>
              <Link href="/smartform" className="inline-block text-xs text-sky-400 font-bold pt-1">כניסה למערכת ←</Link>
            </div>
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-2">
              <Lock className="w-6 h-6 text-emerald-400" />
              <h3 className="font-bold text-white">ProofCraft OS</h3>
              <p className="text-xs text-slate-400 leading-relaxed">כספת Zero-Knowledge מוצפנת וסטודיו הנדסת הקשר (Context Engineering) לארגון פרומפטים, נכסים דיגיטליים ואוטומציות.</p>
              <Link href="/proofcraft" className="inline-block text-xs text-emerald-400 font-bold pt-1">כניסה למערכת ←</Link>
            </div>
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-2">
              <Layers className="w-6 h-6 text-amber-400" />
              <h3 className="font-bold text-white">Tanami360 BackOffice OS</h3>
              <p className="text-xs text-slate-400 leading-relaxed">מערכת הפעלה לעסקים בישראל: ניהול לקוחות (CRM), הצעות מחיר, יומן הנה״ח מותאם רגולציה וסנכרון ענן מאובטח.</p>
              <Link href="/#studio-services" className="inline-block text-xs text-amber-400 font-bold pt-1">הזמנת התאמה לעסק ←</Link>
            </div>
          </div>
        </section>

        <section id="faq" className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2"><FileCheck2 className="w-5 h-5 text-sky-400" /> תהליך התקשרות ופיתוח מול לקוחות עסקיים</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm text-slate-300">
            <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800">
              <div className="font-bold text-sky-400 mb-1">1. אפיון והסכם מסודר</div>
              <p className="text-slate-400">הגדרת דרישות מלאה, אבני דרך ברורות, לוחות זמנים והסכם התקשרות חתום כחוק כולל קבלת עוסק פטור.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800">
              <div className="font-bold text-emerald-400 mb-1">2. פיתוח ואבטחת מידע</div>
              <p className="text-slate-400">בנייה בארכיטקטורה מודרנית (Next.js, TypeScript, Supabase) תוך יישום כותרות אבטחה, RLS ונגישות.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800">
              <div className="font-bold text-amber-400 mb-1">3. מסירה, הדרכה ובעלות</div>
              <p className="text-slate-400">העברת בעלות מלאה על הקוד, הדומיין ומסד הנתונים לידי הלקוח, כולל הדרכה תפעולית וליווי שוטף.</p>
            </div>
          </div>
        </section>
      </main>
      <SocialProofHub />
      <StudioLegalFooter />
    </div>
  );
}