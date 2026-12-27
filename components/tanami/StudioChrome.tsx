"use client";
import React from "react";
import Link from "next/link";
import { ShieldCheck, Sparkles, ArrowLeft, Phone, Mail, MapPin, Building2 } from "lucide-react";
import { TanamiToolItem } from "@/lib/tanami/tools-registry";

export function StudioTopBar() {
  return (
    <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-lg sm:text-xl font-extrabold bg-gradient-to-l from-sky-400 to-indigo-400 bg-clip-text text-transparent">
            Tanami360 Studio
          </Link>
          <span className="hidden lg:inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="w-3.5 h-3.5" />
            100% עיבוד מקומי בדפדפן • אפס העלאה לשרת
          </span>
        </div>
        <nav aria-label="ניווט ראשי" className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm">
          <Link href="/tools" className="px-3 py-1.5 rounded-lg text-slate-300 hover:text-white transition">כלי עבודה</Link><Link href="/tools/smart-backup" className="px-3 py-1.5 rounded-lg text-emerald-300 hover:text-emerald-200 font-semibold transition">גיבוי חכם</Link><Link href="/tools/message-studio" className="px-3 py-1.5 rounded-lg text-amber-300 hover:text-amber-200 font-semibold transition">מחולל מסרים</Link><Link href="/proofcraft" className="px-3 py-1.5 rounded-lg text-sky-300 hover:text-sky-200 font-semibold transition">כספת AI</Link><Link href="/guides" className="px-3 py-1.5 rounded-lg text-slate-300 hover:text-white transition">מדריכים</Link>
          <Link href="/about" className="px-3 py-1.5 rounded-lg text-slate-300 hover:text-white transition">אודות</Link>
          <Link href="/pricing" className="px-3 py-1.5 rounded-lg text-slate-300 hover:text-white transition">מסלולים</Link>
          <Link href="/dashboard" className="px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700/80 transition">אזור אישי</Link>
          <Link href="/#studio-services" className="px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold transition">
            תיאום אפיון
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function StudioPromoSidebar({ tool }: { tool: TanamiToolItem }) {
  return (
    <aside className="space-y-6">
      <div className="rounded-2xl p-6 bg-gradient-to-b from-slate-900 to-slate-950 border border-sky-500/30 shadow-xl">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 mb-3">
          <Sparkles className="w-4 h-4" />
          <span>Tanami360 Studio · הרצליה</span>
        </div>
        <h3 className="text-lg font-bold text-white mb-2">{tool.promoContextTitle}</h3>
        <p className="text-sm text-slate-300 leading-relaxed mb-5">{tool.promoContextDesc}</p>
        <Link href={tool.promoCtaUrl} onClick={() => window.dispatchEvent(new CustomEvent("tanami:select-platform", { detail: tool.shortTitle }))} className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-bold transition">
          <span>{tool.promoCtaText}</span>
          <ArrowLeft className="w-4 h-4" />
        </Link>
      </div>

      <div className="rounded-2xl p-6 bg-slate-900/50 border border-slate-800">
        <h3 className="text-base font-bold text-white mb-4">שאלות נפוצות על הכלי</h3>
        <div className="space-y-4">
          {tool.faqs.map((faq, idx) => (
            <div key={idx} className="border-b border-slate-800/80 pb-3 last:border-0 last:pb-0">
              <h4 className="text-sm font-semibold text-sky-300 mb-1">{faq.q}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}

export function StudioLegalFooter() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="border-t border-slate-800/80 mt-16 pt-10 pb-10 bg-slate-950/60 text-xs text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-6 border-b border-slate-800/70">
          <div className="space-y-2">
            <div className="text-base font-extrabold text-white">Tanami360 Studio</div>
            <p className="text-slate-400 leading-relaxed">
              בית תוכנה וסטודיו לאפיון ופיתוח מערכות AI, פלטפורמות SaaS, משרדים אחוריים לעסקים וכלי עיבוד קבצים מאובטחים בדפדפן.
            </p>
            <p className="inline-flex items-center gap-1.5 text-emerald-400 font-medium pt-1">
              <Building2 className="w-3.5 h-3.5" />
              <span>ישות עסקית רשומה בישראל (עוסק פטור — Tanami360 Studio)</span>
            </p>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-bold text-slate-200">מערכות וכלים</div>
            <ul className="space-y-1.5">
              <li><Link href="/tools" className="hover:text-sky-400 transition">אולר כלי עיבוד מקומי (PDF, מדיה, תמונות)</Link></li>
              <li><Link href="/smartform" className="hover:text-sky-400 transition">SmartForm AI — מילוי טפסים וחתימה בעברית</Link></li>
              <li><Link href="/proofcraft" className="hover:text-sky-400 transition">ProofCraft OS — הנדסת הקשר וכספת מוצפנת</Link></li>
              <li><Link href="/admin" className="hover:text-sky-400 transition">Tanami360 BackOffice OS — משרד אחורי לעסקים</Link></li>
            </ul>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-bold text-slate-200">התקשרות ישירה ושקיפות</div>
            <ul className="space-y-1.5">
              <li className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-sky-400" /> <span>אזור הרצליה, ישראל</span></li>
              <li className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-emerald-400" /> <a href="tel:+972506094445" dir="ltr" className="hover:text-white transition">050-609-4445</a></li>
              <li className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-amber-400" /> <a href="mailto:contact@tanami360.com" className="hover:text-white transition">contact@tanami360.com</a></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {currentYear} Tanami360 Studio · מייסד ומפתח ראשי: Tanami360 Studio · כל הזכויות שמורות.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/about" className="hover:text-white transition">אודות הסטודיו</Link>
            <Link href="/legal#terms" className="hover:text-white transition">תנאי שימוש</Link>
            <Link href="/legal#privacy" className="hover:text-white transition">מדיניות פרטיות</Link>
            <Link href="/legal#accessibility" className="hover:text-white transition">הצהרת נגישות</Link>
            <Link href="/legal#cancellation" className="hover:text-white transition">ביטול עסקה</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}