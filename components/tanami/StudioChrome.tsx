"use client";
import React from "react";
import Link from "next/link";
import { ShieldCheck, Coffee, Sparkles, ArrowLeft } from "lucide-react";
import { TanamiToolItem } from "@/lib/tanami/tools-registry";

export function StudioTopBar() {
  return (
    <header className="border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-lg sm:text-xl font-extrabold bg-gradient-to-l from-sky-400 to-indigo-400 bg-clip-text text-transparent">
            Tanami360 Studio
          </Link>
          <span className="hidden md:inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="w-3.5 h-3.5" />
            100% עיבוד מקומי בדפדפן • אפס העלאה לשרת
          </span>
        </div>
        <nav className="flex items-center gap-2.5 text-xs sm:text-sm">
          <Link href="/about" className="px-3 py-1.5 rounded-lg text-slate-300 hover:text-white transition">אודות</Link><Link href="/dashboard" className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 font-semibold transition">אזור אישי</Link><Link href="/admin" className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition">
            משרד אחורי
          </Link>
          <Link href="/pricing" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition">
            <Coffee className="w-4 h-4" />
            <span>מסלולים ותמחור</span>
          </Link>
          <Link href="#studio-services" className="px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold transition">
            פיתוח מערכת לעסק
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
  return (
    <footer className="border-t border-slate-800/80 mt-16 pt-8 pb-10 text-xs text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p>© 2026 עמנואל תנמי · Tanami360 Studio, הרצליה · hello@tanami360.com · כל הזכויות שמורות.</p>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/about" className="hover:text-slate-300">אודות הסטודיו</Link><Link href="/legal#terms" className="hover:text-white transition">תנאי שימוש והגבלת אחריות</Link>
          <Link href="/legal#privacy" className="hover:text-white transition">מדיניות פרטיות</Link>
          <Link href="/legal#accessibility" className="hover:text-white transition">הצהרת נגישות</Link>
        </div>
      </div>
    </footer>
  );
}