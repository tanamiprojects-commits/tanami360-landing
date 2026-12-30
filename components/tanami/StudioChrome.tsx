"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
  SlidersHorizontal,
  ChevronDown,
  Zap,
  User,
  Menu,
  X,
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

const PRIMARY_NAV_ITEMS = [
  { href: "/tools", label: "כלי עבודה" },
  { href: "/smartform", label: "טפסים וחתימה" },
  { href: "/tools/message-studio", label: "מחולל מסרים" },
  { href: "/vault", label: "My-Vault" },
  { href: "/proofcraft", label: "כספת AI" },
  { href: "/blog", label: "בלוג ומדריכים" },
  { href: "/pricing", label: "מסלולים" },
];

export function StudioTopBar() {
  const pathname = usePathname();
  const [sensoryProfile, setSensoryProfile] = useState<SensoryProfile>("studio-pro");
  const [radarDrawerOpen, setRadarDrawerOpen] = useState(false);
  const [studioMenuOpen, setStudioMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentHref, setCurrentHref] = useState("https://www.tanami360.com");
  const dropdownRef = useRef<HTMLDivElement | null>(null);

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

  useEffect(() => {
    setStudioMenuOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setStudioMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setStudioMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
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
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/92 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* ימין: זהות המותג נקייה ללא כפילויות */}
          <Link
            href="/"
            onClick={() => playSensoryCue("click")}
            className="inline-flex items-center gap-2.5 shrink-0 group"
          >
            <img
              src="/images/studio/tanami360_main_logo.jpg"
              alt="Tanami360 Studio"
              className="w-9 h-9 rounded-xl border border-sky-500/40 object-cover shadow-sm group-hover:border-sky-400 transition"
            />
            <span className="text-lg font-black tracking-tight bg-gradient-to-l from-sky-300 via-sky-400 to-indigo-400 bg-clip-text text-transparent">
              Tanami360 Studio
            </span>
          </Link>

          {/* מרכז: ניווט ראשי אחיד ונקי */}
          <nav
            aria-label="ניווט ראשי"
            className="hidden lg:flex items-center gap-1 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-1"
          >
            {PRIMARY_NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/" && pathname?.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => playSensoryCue("click")}
                  className={`whitespace-nowrap px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                    isActive
                      ? "bg-sky-500/20 text-sky-200 border border-sky-400/40 shadow-sm"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* שמאל: פעולות מרכזיות + תפריט שליטה חכם */}
          <div className="flex items-center gap-2 shrink-0">
            

            <Link
              href="/dashboard"
              onClick={() => playSensoryCue("click")}
              className={`hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-1.5 rounded-xl text-xs font-extrabold border transition ${
                pathname?.startsWith("/dashboard")
                  ? "bg-sky-500 text-slate-950 border-sky-400"
                  : "bg-slate-900 hover:bg-slate-800 text-sky-200 border-sky-500/35"
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>אזור אישי</span>
            </Link>

            {/* תפריט שליטה חכם נפתח */}
            <div ref={dropdownRef} className="relative hidden md:block">
              <button
                type="button"
                onClick={() => {
                  playSensoryCue("click");
                  setStudioMenuOpen((prev) => !prev);
                }}
                aria-expanded={studioMenuOpen}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 rounded-xl border text-xs font-bold transition ${
                  studioMenuOpen
                    ? "bg-slate-800 text-white border-sky-500/50"
                    : "bg-slate-900/90 hover:bg-slate-800 text-slate-200 border-slate-700/90"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <SlidersHorizontal className="w-3.5 h-3.5 text-sky-400" />
                <span>בקרה וכלים</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                    studioMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {studioMenuOpen && (
                <div
                  dir="rtl"
                  className="absolute left-0 mt-2 w-72 rounded-2xl border border-slate-800 bg-slate-950/98 backdrop-blur-xl shadow-2xl p-2 space-y-1 z-50"
                >
                  <Link
                    href="/flow"
                    onClick={() => {
                      playSensoryCue("click");
                      setStudioMenuOpen(false);
                    }}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-amber-500/10 text-amber-200 transition"
                  >
                    <span className="inline-flex items-center gap-2 text-xs font-extrabold">
                      <Zap className="w-4 h-4 text-amber-400" />
                      <span>60 שניות פנאי ו-Web3</span>
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 font-bold">
                      מהיר
                    </span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      playSensoryCue("click");
                      setStudioMenuOpen(false);
                      if (typeof window !== "undefined") setCurrentHref(window.location.href);
                      setRadarDrawerOpen(true);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-emerald-500/10 text-emerald-200 transition text-right"
                  >
                    <span className="inline-flex items-center gap-2 text-xs font-bold">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>סורק אבטחה חי לעמוד</span>
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-extrabold">
                      A+
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playSensoryCue("click");
                      setStudioMenuOpen(false);
                      window.dispatchEvent(new CustomEvent("tanami:open-sensory-dict"));
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-sky-500/10 text-sky-200 transition text-right"
                  >
                    <span className="inline-flex items-center gap-2 text-xs font-bold">
                      <BookOpen className="w-4 h-4 text-sky-400" />
                      <span>מילון אפקטים ופעולות</span>
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-300 font-bold">
                      מדריך
                    </span>
                  </button>

                  <div className="border-t border-slate-800/80 my-1" />

                  <button
                    type="button"
                    onClick={() => {
                      toggleQuickMute();
                      setStudioMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-slate-900 text-slate-200 transition text-right"
                  >
                    <span className="inline-flex items-center gap-2 text-xs font-bold">
                      {sensoryProfile === "silent" ? (
                        <VolumeX className="w-4 h-4 text-rose-400" />
                      ) : (
                        <Volume2 className="w-4 h-4 text-emerald-400" />
                      )}
                      <span>חוויית סאונד ואפקטים</span>
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        sensoryProfile === "silent"
                          ? "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                          : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                      }`}
                    >
                      {sensoryProfile === "silent" ? "מושתק" : "פעיל"}
                    </span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                playSensoryCue("click");
                setMobileMenuOpen((prev) => !prev);
              }}
              aria-label="תפריט ניווט"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-800 bg-slate-900 text-slate-200 hover:text-white transition"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            dir="rtl"
            className="lg:hidden border-t border-slate-800 bg-slate-950/98 px-4 py-4 space-y-3"
          >
            <div className="grid grid-cols-2 gap-2">
              {PRIMARY_NAV_ITEMS.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/" && pathname?.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => {
                      playSensoryCue("click");
                      setMobileMenuOpen(false);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                      isActive
                        ? "bg-sky-500/20 text-sky-200 border-sky-400/40"
                        : "bg-slate-900 text-slate-200 border-slate-800"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/dashboard"
                onClick={() => {
                  playSensoryCue("click");
                  setMobileMenuOpen(false);
                }}
                className="px-3 py-2 rounded-xl text-xs font-extrabold bg-sky-500/15 text-sky-200 border border-sky-500/35"
              >
                אזור אישי
              </Link>
              <Link
                href="/flow"
                onClick={() => {
                  playSensoryCue("click");
                  setMobileMenuOpen(false);
                }}
                className="px-3 py-2 rounded-xl text-xs font-extrabold bg-amber-500/15 text-amber-200 border border-amber-400/35"
              >
                60 שניות פנאי
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (typeof window !== "undefined") setCurrentHref(window.location.href);
                  setRadarDrawerOpen(true);
                }}
                className="px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs font-bold text-emerald-200 inline-flex items-center gap-1.5"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>A+ אבטחה חיה</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  window.dispatchEvent(new CustomEvent("tanami:open-sensory-dict"));
                }}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-bold text-sky-300 inline-flex items-center gap-1.5"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>מילון אפקטים</span>
              </button>

              <button
                type="button"
                onClick={toggleQuickMute}
                className={`px-3 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 ${
                  sensoryProfile === "silent"
                    ? "border-rose-500/40 bg-rose-500/15 text-rose-300"
                    : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                }`}
              >
                {sensoryProfile === "silent" ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{sensoryProfile === "silent" ? "שקט מוחלט" : "חוויה פעילה"}</span>
              </button>
            </div>
          </div>
        )}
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