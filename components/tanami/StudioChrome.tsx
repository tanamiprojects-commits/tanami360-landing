"use client";
import { Web3IdentityCard } from "@/components/tanami/Web3IdentityCard";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Sparkles,
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Building2,
  Volume2,
  VolumeX,
  BookOpen,
} from "lucide-react";
import { TanamiToolItem } from "@/lib/tanami/tools-registry";
import SecurityRadarStudio from "@/components/tanami/SecurityRadarStudio";
import { LivePulseTicker } from "@/components/tanami/LiveBrandPublicWidgets";
import {
  SensoryProfile,
  getSavedSensoryProfile,
  saveSensoryProfile,
  playSensoryCue,
} from "@/lib/tanami/sensory-engine";

export function StudioTopBar() {
  const [sensoryProfile, setSensoryProfile] = useState<SensoryProfile>("studio-pro");
  const [radarDrawerOpen, setRadarDrawerOpen] = useState(false);
  const [currentHref, setCurrentHref] = useState("https://www.tanami360.com");

  useEffect(() => {
    setSensoryProfile(getSavedSensoryProfile());
    if (typeof window !== "undefined") setCurrentHref(window.location.href);
    const handler = (e: Event) => {
      const next = (e as CustomEvent<SensoryProfile>).detail;
      if (next) setSensoryProfile(next);
    };
    window.addEventListener("tanami:sensory-change", handler);
    return () => window.removeEventListener("tanami:sensory-change", handler);
  }, []);

  const toggleQuickMute = () => {
    const next: SensoryProfile = sensoryProfile === "silent" ? "studio-pro" : "silent";
    setSensoryProfile(next);
    saveSensoryProfile(next);
    if (next === "studio-pro") {
      playSensoryCue("success", "studio-pro");
    }
    fetch("/api/user/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspace: { sensoryProfile: next } }),
    }).catch(() => {});
  };

  return (
    <>
    <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            onClick={() => playSensoryCue("click")}
            className="inline-flex items-center gap-2.5 group"
          >
            <img
              src="/images/studio/tanami360_main_logo.jpg"
              alt="Tanami360 Studio Logo"
              className="w-9 h-9 rounded-xl border border-sky-500/40 object-cover shadow-md group-hover:scale-105 transition"
            />
            <span className="text-lg sm:text-xl font-extrabold bg-gradient-to-l from-sky-400 to-indigo-400 bg-clip-text text-transparent">
              Tanami360 Studio
            </span>
          </Link>
          <span className="hidden xl:inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="w-3.5 h-3.5" />
            100% עיבוד מקומי בדפדפן
          </span>
        </div>

        <nav aria-label="ניווט ראשי" className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs sm:text-sm">
          <Link href="/tools" onClick={() => playSensoryCue("click")} className="px-2.5 py-1.5 rounded-lg text-slate-300 hover:text-white transition">כלי עבודה</Link>
          <Link href="/smartform" onClick={() => playSensoryCue("click")} className="px-2.5 py-1.5 rounded-lg text-sky-300 hover:text-sky-200 font-semibold transition">טפסים וחתימה</Link>
          <Link href="/tools/message-studio" onClick={() => playSensoryCue("click")} className="px-2.5 py-1.5 rounded-lg text-amber-300 hover:text-amber-200 font-semibold transition">מחולל מסרים</Link>
          <Link href="/proofcraft" onClick={() => playSensoryCue("click")} className="px-2.5 py-1.5 rounded-lg text-emerald-300 hover:text-emerald-200 font-semibold transition">כספת AI</Link>
          <Link href="/flow" onClick={() => playSensoryCue("click")} className="whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-l from-amber-500/20 via-orange-500/15 to-indigo-500/20 hover:from-amber-500/30 hover:to-indigo-500/30 text-amber-200 border border-amber-400/50 shadow-[0_0_16px_rgba(245,158,11,0.2)] font-extrabold transition"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" /><span>60 שניות פנאי</span></Link>
          <Link href="/pricing" onClick={() => playSensoryCue("click")} className="px-2.5 py-1.5 rounded-lg text-slate-300 hover:text-white transition">מסלולים</Link>
          <Link href="/dashboard" onClick={() => playSensoryCue("click")} className="whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-l from-sky-500/20 to-emerald-500/20 hover:from-sky-500/30 hover:to-emerald-500/30 text-sky-100 border border-sky-400/50 shadow-[0_0_16px_rgba(56,189,248,0.2)] font-extrabold transition"><span className="w-1.5 h-1.5 rounded-full bg-sky-400" /><span>אזור אישי</span></Link>
          <Web3IdentityCard compact={true} />
          

          <button
            type="button"
            onClick={() => {
              playSensoryCue("click");
              window.dispatchEvent(new CustomEvent("tanami:open-sensory-dict"));
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20 text-xs font-semibold transition"
            title="מילון אפקטים, צלילים ופעולות"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden md:inline">מילון אפקטים</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playSensoryCue("click");
              if (typeof window !== "undefined") setCurrentHref(window.location.href);
              setRadarDrawerOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 text-xs font-extrabold transition"
            title="סורק אבטחה חי (A+) לעמוד הנוכחי ולכל אתר ברשת"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>A+ אבטחה חיה</span>
          </button>

          <button
            type="button"
            onClick={toggleQuickMute}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition ${
              sensoryProfile === "silent"
                ? "border-rose-500/40 bg-rose-500/15 text-rose-300"
                : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
            }`}
            title={sensoryProfile === "silent" ? "מצב שקט מוחלט פעיל — לחץ להפעלת חוויה" : "חוויית סאונד ואפקטים פעילה — לחץ לשקט מוחלט"}
          >
            {sensoryProfile === "silent" ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{sensoryProfile === "silent" ? "שקט מוחלט" : "חוויה פעילה"}</span>
          </button>
        </nav>
      </div>
    </header>
      <LivePulseTicker />

      {radarDrawerOpen && (
        <div dir="rtl" className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md overflow-y-auto p-4 sm:p-6">
          <div className="max-w-5xl mx-auto bg-slate-950 border border-sky-500/40 rounded-3xl p-5 sm:p-7 shadow-2xl space-y-5">
            <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-6 h-6 text-emerald-400" />
                <div>
                  <h2 className="text-lg font-black text-white">Tanami360 Security Radar — אימות אבטחה חי</h2>
                  <p className="text-xs text-slate-400">סריקה בזמן אמת של הדף הנוכחי או כל כתובת URL שתזין</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Link href="/tools/security-radar" onClick={() => setRadarDrawerOpen(false)} className="px-3 py-1.5 rounded-xl bg-sky-500/15 text-sky-300 border border-sky-500/30 text-xs font-bold hover:bg-sky-500/25 transition">
                  מסך מלא
                </Link>
                <button type="button" onClick={() => { playSensoryCue("click"); setRadarDrawerOpen(false); }} className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition">
                  סגור ✕
                </button>
              </div>
            </div>
            <SecurityRadarStudio initialUrl={currentHref} compact />
          </div>
        </div>
      )}
    </>
  );
}

export function StudioPromoSidebar({ tool }: { tool: TanamiToolItem }) {
  return (
    <aside className="space-y-6">
      <div className="rounded-2xl overflow-hidden bg-gradient-to-b from-slate-900 to-slate-950 border border-sky-500/30 shadow-xl">
        <img src="/images/studio/tanami360_platforms.jpg" alt={tool.shortTitle} className="w-full h-36 object-cover border-b border-slate-800" />
        <div className="p-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 mb-3">
            <Sparkles className="w-4 h-4" />
            <span>Tanami360 Studio · הרצליה</span>
          </div>
          <h3 className="text-lg font-bold text-white mb-2">{tool.promoContextTitle}</h3>
          <p className="text-sm text-slate-300 leading-relaxed mb-5">{tool.promoContextDesc}</p>
          <Link
            href={tool.promoCtaUrl}
            onClick={() => {
              playSensoryCue("start");
              window.dispatchEvent(new CustomEvent("tanami:select-platform", { detail: tool.shortTitle }));
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-bold transition"
          >
            <span>{tool.promoCtaText}</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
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
          <div className="space-y-2.5">
            <div className="flex items-center gap-2.5">
              <img src="/images/studio/tanami360_main_logo.jpg" alt="Tanami360 Studio" className="w-8 h-8 rounded-lg border border-sky-500/30 object-cover" />
              <span className="text-base font-extrabold text-white">Tanami360 Studio</span>
            </div>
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
              <li><Link href="/flow" className="hover:text-amber-400 transition">Life-Admin Arcade — ניקוי מטלות ב-60 שניות</Link></li>
              <li><Link href="/tools/quality-radar" className="hover:text-emerald-400 transition">Quality & E2E Radar — רדאר איכות ותעודות אימות</Link></li>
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