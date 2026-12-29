"use client";
import InteractiveQuoteCalculator from "@/components/tanami/InteractiveQuoteCalculator";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, CheckCircle2, Rocket, ShieldCheck, Layers, Phone, FileSignature, ExternalLink, CreditCard } from "lucide-react";
import { StudioTopBar, StudioLegalFooter } from "@/components/tanami/StudioChrome";
import {
  DEFAULT_EXTENDED_MONETIZATION,
  resolveProviderCheckoutUrl,
  type ExtendedMonetizationConfig,
} from "@/lib/tanami/usage-and-billing";

export default function PricingAndPlansPage() {
  const [loading, setLoading] = useState(false);
  const [billingMode, setBillingMode] = useState<"monthly" | "one-time">("monthly");
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [remoteConfig, setRemoteConfig] = useState<Partial<ExtendedMonetizationConfig> | null>(null);

  useEffect(() => {
    fetch("/api/reviews")
      .then((r) => r.json())
      .then((d) => {
        if (d?.monetization) setRemoteConfig(d.monetization);
      })
      .catch(() => {});
  }, []);

  const mergedConfig: ExtendedMonetizationConfig = {
    ...DEFAULT_EXTENDED_MONETIZATION,
    ...(remoteConfig || {}),
    tranzila: {
      ...DEFAULT_EXTENDED_MONETIZATION.tranzila,
      ...(remoteConfig?.tranzila || {}),
    },
  };

  const planTitle = mergedConfig.planName || "Tanami360 Pro";
  const monthlyPrice = mergedConfig.monthlyPriceIls ?? 79;
  const oneTimePrice = mergedConfig.oneTimeAllAccessIls ?? 299;
  const activePrice = billingMode === "monthly" ? monthlyPrice : oneTimePrice;
  const resolvedUrl = mergedConfig.enabled
    ? resolveProviderCheckoutUrl(mergedConfig, billingMode)
    : "";
  const ctaText = mergedConfig.ctaLabel || "הצטרפות למסלול Pro ←";

  const handleSubscribe = async () => {
    setStatusNotice(null);
    if (resolvedUrl) {
      window.open(resolvedUrl, "_blank", "noopener,noreferrer");
      return;
    }
    const priceId = process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID || "";
    if (!priceId) {
      setStatusNotice("המסלול פתוח כעת בהרשמה ישירה דרך טופס האפיון או בטלפון 050-609-4445.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setStatusNotice("ניתן להשאיר פנייה בטופס האפיון או ליצור קשר ישיר בטלפון 050-609-4445.");
      }
    } catch {
      setStatusNotice("שגיאה זמנית בחיבור לסליקה. ניתן לפנות ישירות ל-support@tanami360.com.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-br from-slate-950 via-[#070B14] to-sky-950/40 text-slate-100">
      <StudioTopBar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-12">
        <div className="max-w-6xl mx-auto px-4 pt-6 mb-8">
          <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/80 shadow-2xl">
            <img src="/images/studio/tab-playbooks-hero.jpg" alt="מסלולים ותוכניות עבודה Tanami360" className="w-full h-44 sm:h-56 object-cover object-left opacity-95" />
            <div className="absolute inset-0 bg-gradient-to-l from-[#070B14] via-[#070B14]/80 to-transparent flex flex-col justify-center p-6 sm:p-10">
              <span className="inline-flex w-fit rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300 mb-2">מסלולים וחבילות סטודיו</span>
              <h2 className="text-2xl sm:text-3xl font-black text-white">בחירת מסלול עבודה מותאם אישית</h2>
            </div>
          </div>
        </div>

        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30 mb-3">
            <Sparkles className="w-3.5 h-3.5" /> Tanami360 Studio · מודל התקשרות שקוף לעסקים
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white mb-3">פיתוח מערכות ותשתיות בהתאמה אישית</h1>
          <p className="text-slate-400 text-sm sm:text-base">
            כלי העיבוד המקומיים באתר פתוחים לשימוש חופשי. עבור פרויקטים עסקיים — אנו עובדים במודל של אפיון הנדסי מסודר, אבני דרך ברורות והסכם התקשרות חתום כחוק (עוסק פטור — פטור ממע״מ).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <div className="rounded-3xl bg-gradient-to-b from-slate-900 to-slate-950 border border-emerald-500/35 p-7 flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                  <Layers className="w-6 h-6 text-emerald-400" />
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                  תמחור לפי אפיון
                </span>
              </div>
              <h2 className="text-2xl font-extrabold text-white mb-2">פיתוח מערכת Turnkey בהתאמה אישית</h2>
              <p className="text-sm text-slate-300 leading-relaxed mb-6">
                אפיון, עיצוב ופיתוח מלא של מערכת ניהול (BackOffice OS), פלטפורמת AI, אוטומציות ארגוניות או אתר מוצר — בבעלות מלאה שלך.
              </p>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300 mb-8">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> מסמך אפיון מפורט והסכם התקשרות לפי אבני דרך</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> ארכיטקטורת אבטחה מלאה (CSP, HSTS, RLS, TLS 1.3)</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> הנגשה מלאה בעברית (RTL) ומסירת קוד מלאה</li>
                <li className="flex items-center gap-2"><FileSignature className="w-4 h-4 text-amber-400 shrink-0" /> הפקת קבלת עוסק פטור רשמית (0% מע״מ • החל מ-1,200 ₪ לדף נחיתה ועד 3,000 ₪+ למערכת AI)</li>
              </ul>
            </div>
            <div className="space-y-2.5">
              <Link href="/#studio-services" className="block w-full py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm text-center transition">
                תיאום שיחת אפיון והצעת מחיר ←
              </Link>
              <a href="tel:050-609-4445" className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-200 text-xs font-semibold transition">
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span>התייעצות טלפונית ישירה: 050-609-4445</span>
              </a>
            </div>
          </div>
          <div className="rounded-3xl bg-gradient-to-b from-slate-900 to-sky-950/30 border border-sky-500/40 p-7 flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center">
                  <Rocket className="w-6 h-6 text-sky-400" />
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
                  {resolvedUrl && !mergedConfig.sandboxMode ? "סליקה חיה פעילה" : "מסונכרן מהמשרד האחורי"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-950/80 border border-slate-800 mb-4">
                <button
                  type="button"
                  onClick={() => setBillingMode("monthly")}
                  className={`py-2 px-3 rounded-lg text-xs font-bold transition ${billingMode === "monthly" ? "bg-sky-600 text-white" : "text-slate-400 hover:text-white"}`}
                >
                  מנוי חודשי (₪{monthlyPrice})
                </button>
                <button
                  type="button"
                  onClick={() => setBillingMode("one-time")}
                  className={`py-2 px-3 rounded-lg text-xs font-bold transition ${billingMode === "one-time" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"}`}
                >
                  גישה קבועה (₪{oneTimePrice})
                </button>
              </div>

              <div className="flex items-baseline justify-between mb-2">
                <h2 className="text-2xl font-extrabold text-white">{planTitle}</h2>
                <div className="text-left">
                  <span className="text-2xl font-extrabold text-sky-400">
                    ₪{activePrice} <span className="text-xs font-normal text-slate-400">{billingMode === "monthly" ? "/ חודש" : "חד-פעמי"}</span>
                  </span>
                  <div className="text-[11px] font-bold text-emerald-400">עוסק פטור • 0% מע״מ • קבלה</div>
                </div>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed mb-6">
                אירוח ענן מנוהל, גיבויים מוצפנים, עדכוני אבטחה שוטפים וגישה מלאה לכל 15 הכלים והמשרד האחורי ללא מגבלה יומית.
              </p>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300 mb-8">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" /> גישה בלתי מוגבלת לכל כלי Studio ו-AI</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" /> תמיכה ב-Bit, Apple/Google Pay וכרטיסי אשראי</li>
                <li className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" /> סליקה מאובטחת • ביטול בכל עת ללא התחייבות</li>
              </ul>
            </div>
            <div className="space-y-2.5">
              {statusNotice && (
                <div className="p-3 rounded-xl bg-sky-500/15 border border-sky-500/35 text-xs text-sky-200 font-semibold">
                  {statusNotice}
                </div>
              )}
              <button onClick={handleSubscribe} disabled={loading} className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-l from-sky-500 to-indigo-600 hover:opacity-95 text-white font-bold text-sm transition disabled:opacity-50 inline-flex items-center justify-center gap-2">
                <CreditCard className="w-4 h-4" />
                <span>{loading ? "מעביר לסליקה מאובטחת..." : ctaText}</span>
                {resolvedUrl && <ExternalLink className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
        <InteractiveQuoteCalculator />
      </main>
      <StudioLegalFooter />
    </div>
  );
}
