import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Cpu, Layers, Building2, Mail, ArrowRight, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "אודות Tanami360 Studio | פיתוח מערכות AI, פלטפורמות וכלים חכמים",
  description: "הכירו את Tanami360 Studio מהרצליה: סטודיו להנדסת תוכנה, מערכות AI, משרדים אחוריים לעסקים וכלי עיבוד קבצים מאובטחים בדפדפן.",
};

export default function AboutPage() {
  return (
    <div dir="rtl" className="min-h-screen bg-[#070B14] text-slate-200 py-12 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <span className="text-xs font-bold text-sky-400">Tanami360 Studio · הרצליה, ישראל</span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-1">אודות הסטודיו והתשתית הטכנולוגית</h1>
          </div>
          <Link href="/" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-bold"><ArrowRight className="w-4 h-4" /> חזרה לדף הבית</Link>
        </div>

        <section className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2"><Building2 className="w-5 h-5 text-amber-400" /> מי אנחנו ומה אנחנו בונים</h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            <strong>Tanami360 Studio</strong> הוא בית תוכנה וסטודיו לאפיון ופיתוח פלטפורמות SaaS, מערכות AI ארגוניות, מחוללי מסמכים חכמים ומשרדי ניהול (BackOffice OS) עבור יזמים, עצמאים ועסקים בישראל.
          </p>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            הגישה ההנדסית שלנו מבוססת על שקיפות מלאה והוכחת יכולת חיה: כל הכלים החינמיים באתר (עיבוד PDF, כיווץ תמונות ווידאו, מילוי טפסים בעברית וכספת מוצפנת) רצים 100% בדפדפן של המשתמש באפס העלאה לשרת — כעדות חיה לרמת הביצועים, הפרטיות וחוויית המשתמש שאנו מספקים ללקוחותינו.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-white">מערכות ופלטפורמות שנבנו בסטודיו (הוכחת ביצוע חיה)</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-2">
              <Cpu className="w-6 h-6 text-sky-400" />
              <h3 className="font-bold text-white">SmartForm AI</h3>
              <p className="text-xs text-slate-400 leading-relaxed">מערכת למילוי טפסים רשמיים בעברית (RTL) על גבי ה-PDF המקורי, חתימה דיגיטלית, מחולל קורות חיים ומרכז זכויות ורשויות.</p>
              <Link href="/smartform" className="inline-block text-xs text-sky-400 font-bold pt-1">התנסה במערכת ←</Link>
            </div>
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-2">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
              <h3 className="font-bold text-white">ProofCraft OS</h3>
              <p className="text-xs text-slate-400 leading-relaxed">כספת Zero-Knowledge מוצפנת וסטודיו הנדסת הקשר (Context Engineering) לארגון פרומפטים, נכסים דיגיטליים ואוטומציות.</p>
              <Link href="/proofcraft" className="inline-block text-xs text-emerald-400 font-bold pt-1">התנסה במערכת ←</Link>
            </div>
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-2">
              <Layers className="w-6 h-6 text-amber-400" />
              <h3 className="font-bold text-white">Tanami360 BackOffice OS</h3>
              <p className="text-xs text-slate-400 leading-relaxed">מערכת הפעלה לעסקים בישראל: ניהול לקוחות (CRM), הצעות מחיר, יומן הנה״ח מותאם 2026, וסנכרון ענן מאובטח.</p>
              <Link href="/#studio-services" className="inline-block text-xs text-amber-400 font-bold pt-1">הזמן מערכת לעסק ←</Link>
            </div>
          </div>
        </section>

        <section className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-white">פרטי התקשרות, אבטחה ושקיפות</h2>
            <div className="text-xs sm:text-sm text-slate-300 space-y-1">
              <p className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> מיקום הסטודיו: הרצליה, ישראל</p>
              <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-sky-400" /> דוא״ל עסקי ישיר: <a href="mailto:hello@tanami360.com" className="text-sky-400 underline">hello@tanami360.com</a></p>
              <p className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-amber-400" /> תאימות מלאה לחוק הגנת הפרטיות (תיקון 13), GDPR ותקן נגישות 5568</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white">GitHub של הסטודיו</a>
            <Link href="/legal" className="px-4 py-2.5 rounded-xl bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold">מסמכים משפטיים ופרטיות</Link>
          </div>
        </section>
      </div>
    </div>
  );
}