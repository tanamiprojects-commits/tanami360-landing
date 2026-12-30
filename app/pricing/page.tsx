"use client";
import InteractiveQuoteCalculator from "@/components/tanami/InteractiveQuoteCalculator";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, CheckCircle2, Rocket, ShieldCheck, Layers, Phone, FileSignature, ExternalLink, CreditCard, Check, X as XIcon, Crown } from "lucide-react";
import { StudioTopBar, StudioLegalFooter } from "@/components/tanami/StudioChrome";
import {
  DEFAULT_EXTENDED_MONETIZATION,
  resolveProviderCheckoutUrl,
  type ExtendedMonetizationConfig,
} from "@/lib/tanami/usage-and-billing";

const FREEMIUM_MATRIX = [
  { feature: "שמירת פריטים מקומית (My-Vault)", free: "כן (עד 10 פריטים)", pro: "כן (ללא הגבלה)" },
  { feature: "סנכרון ענן בזמן אמת (Supabase)", free: "לא", pro: "כן" },
  { feature: "שיתוף משפחתי והרשאות שותפים", free: "לא", pro: "כן" },
  { feature: "מספר מכשירים מסונכרנים", free: "1", pro: "ללא הגבלה" },
  { feature: "גיבוי אוטומטי מוצפן (AES-256)", free: "לא", pro: "כן" },
  { feature: "ייצוא נתונים וגיבוי מדיה", free: "מוגבל (תקציר TXT)", pro: "מלא (JSON + תמונות)" },
  { feature: "שמירת טפסים וחתימות בענן (SmartForm)", free: "לא (הורדה מקומית)", pro: "כן + היסטוריה" },
  { feature: "שיתוף קבצים מאובטח עם תוקף וסיסמה", free: "לא", pro: "כן" },
];

export default function PricingAndPlansPage() {
  const [loading, setLoading] = useState(false);
  const [billingMode, setBillingMode] = useState<"monthly" | "yearly" | "one-time">("yearly");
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

  const planTitle = mergedConfig.planName || "Tanami360 & My-Vault Pro";
  const monthlyPrice = mergedConfig.monthlyPriceIls ?? 79;
  const yearlyMonthlyEquiv = Math.round(monthlyPrice * 0.75);
  const yearlyTotalPrice = yearlyMonthlyEquiv * 12;
  const oneTimePrice = mergedConfig.oneTimeAllAccessIls ?? 249;

  const activePrice =
    billingMode === "monthly" ? monthlyPrice : billingMode === "yearly" ? yearlyTotalPrice : oneTimePrice;
  const providerMode = billingMode === "monthly" ? "monthly" : "one-time";
  const resolvedUrl = mergedConfig.enabled
    ? resolveProviderCheckoutUrl(mergedConfig, providerMode)
    : "";
  const ctaText = mergedConfig.ctaLabel || "שדרוג למסלול Pro ללא הגבלה ←";

  const handleSubscribe = async () => {
    setStatusNotice(null);
    if (resolvedUrl) {
      window.open(resolvedUrl, "_blank", "noopener,noreferrer");
      return;
    }
    const priceId = process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID || "";
    if (!priceId) {
      setStatusNotice("המסלול זמין להפעלה מיידית — ניתן ליצור קשר ישיר בטלפון 050-609-4445 או להשאיר פרטים בטופס האפיון.");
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
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-14 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
            <Sparkles className="w-3.5 h-3.5" /> Tanami360 · מודל Freemium שקוף לעסקים ולמשפחות
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white">התחל בחינם — שדרג ל-My-Vault Pro כשתצטרך ענן</h1>
          <p className="text-slate-400 text-sm sm:text-base">
            כל כלי עיבוד ה-PDF, התמונות והטפסים המקומיים פתוחים חינם. מסלול Pro פותח סנכרון ענן בזמן אמת, שיתוף משפחתי, גיבוי אוטומטי וכספת מסמכים חתומים בענן.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-7 flex flex-col justify-between shadow-xl">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-800 text-slate-300">מסלול התחלה</span>
                <span className="text-2xl font-extrabold text-white">₪0 <span className="text-xs font-normal text-slate-400">/ לתמיד</span></span>
              </div>
              <h2 className="text-2xl font-extrabold text-white mb-2">Tanami360 Free</h2>
              <p className="text-sm text-slate-400 mb-6">אידיאלי לשימוש יומיומי מקומי במכשיר אחד ללא הרשמה וללא עלות.</p>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300 mb-8">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> My-Vault מקומי (עד 10 פריטים במכשיר 1)</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> שימוש בכל כלי ה-PDF, התמונות והחתימה</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> ייצוא תקציר טקסטואלי מקומי</li>
              </ul>
            </div>
            <Link href="/vault" className="block w-full py-3.5 px-5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm text-center transition">
              כניסה חינמית ל-My-Vault ←
            </Link>
          </div>

          <div className="rounded-3xl bg-gradient-to-b from-slate-900 to-sky-950/40 border-2 border-sky-500/60 p-7 flex flex-col justify-between shadow-2xl relative">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1 text-xs font-black px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40">
                  <Crown className="w-3.5 h-3.5" /> המומלץ ביותר
                </span>
                <span className="text-xs font-bold text-emerald-400">עוסק פטור • 0% מע״מ</span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-950/90 border border-slate-800 mb-4">
                <button type="button" onClick={() => setBillingMode("monthly")} className={`py-2 px-2 rounded-lg text-[11px] font-bold transition ${billingMode === "monthly" ? "bg-sky-600 text-white" : "text-slate-400 hover:text-white"}`}>
                  חודשי (₪{monthlyPrice})
                </button>
                <button type="button" onClick={() => setBillingMode("yearly")} className={`py-2 px-2 rounded-lg text-[11px] font-bold transition ${billingMode === "yearly" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"}`}>
                  שנתי (-25%)
                </button>
                <button type="button" onClick={() => setBillingMode("one-time")} className={`py-2 px-2 rounded-lg text-[11px] font-bold transition ${billingMode === "one-time" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"}`}>
                  לכל החיים
                </button>
              </div>

              <div className="flex items-baseline justify-between mb-2">
                <h2 className="text-xl font-extrabold text-white">{planTitle}</h2>
                <div className="text-left">
                  <span className="text-2xl font-extrabold text-sky-400">
                    ₪{billingMode === "yearly" ? yearlyMonthlyEquiv : activePrice}
                    <span className="text-xs font-normal text-slate-400">
                      {billingMode === "one-time" ? " חד-פעמי" : " / חודש"}
                    </span>
                  </span>
                  {billingMode === "yearly" && (
                    <div className="text-[11px] text-emerald-400 font-bold">חיוב שנתי ₪{yearlyTotalPrice}</div>
                  )}
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-5">
                סנכרון ענן אמיתי, שיתוף משפחתי, גיבוי אוטומטי, שמירת טפסים חתומים בענן ושיתוף קבצים מאובטח ללא הגבלת מכשירים.
              </p>
              <ul className="space-y-2 text-xs text-slate-200 mb-6">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" /> My-Vault ללא הגבלה + סנכרון ענן ושיתוף משפחתי</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" /> שמירת טפסים, חתימות והצעות מחיר בענן</li>
                <li className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" /> שיתוף קבצים מאובטח עם סיסמה ותוקף זמן</li>
              </ul>
            </div>
            <div className="space-y-2.5">
              {statusNotice && (
                <div className="p-3 rounded-xl bg-sky-500/15 border border-sky-500/35 text-xs text-sky-200 font-semibold">
                  {statusNotice}
                </div>
              )}
              <button onClick={handleSubscribe} disabled={loading} className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-l from-sky-500 to-indigo-600 hover:opacity-95 text-white font-extrabold text-sm transition disabled:opacity-50 inline-flex items-center justify-center gap-2">
                <CreditCard className="w-4 h-4" />
                <span>{loading ? "מעביר לסליקה מאובטחת..." : ctaText}</span>
                {resolvedUrl && <ExternalLink className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="rounded-3xl bg-gradient-to-b from-slate-900 to-slate-950 border border-emerald-500/35 p-7 flex flex-col justify-between shadow-xl">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                  <Layers className="w-5 h-5 text-emerald-400" />
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                  White Label & Turnkey
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-white mb-2">מיתוג לבן ופיתוח מותאם</h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
                הטמעת כלי Tanami360 תחת המותג והדומיין שלך או בניית מערכת BackOffice ו-AI מלאה לעסק.
              </p>
              <ul className="space-y-2 text-xs text-slate-300 mb-6">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> White Label מלא עם לוגו ודומיין של העסק</li>
                <li className="flex items-center gap-2"><FileSignature className="w-4 h-4 text-amber-400 shrink-0" /> קבלת עוסק פטור רשמית (0% מע״מ)</li>
              </ul>
            </div>
            <div className="space-y-2">
              <Link href="/#studio-services" className="block w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs sm:text-sm text-center transition">
                תיאום שיחת אפיון והצעת מחיר ←
              </Link>
              <a href="tel:050-609-4445" className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-200 text-xs font-semibold transition">
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span>050-609-4445</span>
              </a>
            </div>
          </div>
        </div>

        <section className="rounded-3xl border border-slate-800 bg-slate-900/75 p-6 sm:p-8 overflow-x-auto">
          <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-5">השוואת יכולות מלאה: חינם מול Pro</h2>
          <table className="w-full text-right border-collapse min-w-[560px]">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-400">
                <th className="py-3 px-4 font-bold">יכולת במערכת</th>
                <th className="py-3 px-4 font-bold">חינם (Free)</th>
                <th className="py-3 px-4 font-extrabold text-sky-400">Pro (בתשלום)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-xs sm:text-sm">
              {FREEMIUM_MATRIX.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-800/30">
                  <td className="py-3.5 px-4 font-semibold text-white">{row.feature}</td>
                  <td className="py-3.5 px-4 text-slate-400">
                    {row.free === "לא" ? (
                      <span className="inline-flex items-center gap-1 text-rose-400"><XIcon className="w-3.5 h-3.5" /> לא</span>
                    ) : (
                      row.free
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-emerald-300">
                    <span className="inline-flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-400 shrink-0" /> {row.pro}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <InteractiveQuoteCalculator />
      </main>
      <StudioLegalFooter />
    </div>
  );
}
