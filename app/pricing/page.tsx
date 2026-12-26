"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Coffee, Sparkles, ArrowRight, CheckCircle2, Rocket, ShieldCheck } from "lucide-react";
import { StudioTopBar, StudioLegalFooter } from "@/components/tanami/StudioChrome";

export default function PricingAndSupportPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async () => {
    setLoading(true);
    try {
      const priceId = "price_1Ts1UxHaU1rZ5s1kJCYGBObR";
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert("מערכת הסליקה בהגדרה — ניתן להשאיר פנייה ישירה בטופס האפיון בעמוד הבית.");
      }
    } catch {
      alert("שגיאה בחיבור לשרת הסליקה.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-br from-amber-950/35 via-[#070B14] to-sky-950/40 text-slate-100">
      <StudioTopBar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-12">
        <button onClick={() => router.back()} className="inline-flex items-center gap-2 text-xs sm:text-sm text-sky-400 hover:text-sky-300 mb-6 font-semibold">
          <ArrowRight className="w-4 h-4" /> חזרה בדיוק למקום שממנו הגעת
        </button>

        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 mb-3">
            <Sparkles className="w-3.5 h-3.5" /> Tanami360 Studio · תמיכה ומסלולי פיתוח
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white mb-3">תומכים בכלים החינמיים או בונים מערכת לעסק</h1>
          <p className="text-slate-400 text-sm sm:text-base">כל הכלים ב-Tanami360 פתוחים בחינם. כאן תוכל לתמוך בהמשך הפיתוח או להצטרף למסלול פיתוח ותחזוקה אישי.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {/* Card 1: Coffee / Community Support */}
          <div className="rounded-3xl bg-gradient-to-b from-slate-900 to-amber-950/20 border border-amber-500/35 p-7 flex flex-col justify-between shadow-2xl">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mb-4">
                <Coffee className="w-6 h-6 text-amber-400" />
              </div>
              <h2 className="text-2xl font-extrabold text-white mb-2">תמיכה והזמנה לקפה ☕</h2>
              <p className="text-sm text-slate-300 leading-relaxed mb-6">
                חסכנו לך זמן בעיבוד PDF, תמונות או וידאו? התמיכה שלך עוזרת לנו לפתח עוד כלים חינמיים ולשמור על האתר נקי מפרסומות מעיקות.
              </p>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300 mb-8">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-amber-400" /> מימון פיתוח כלי AI ופרטיות חדשים</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-amber-400" /> שמירה על 100% חינם וללא הגבלת קבצים</li>
              </ul>
            </div>
            <Link href="/#studio-services" className="w-full py-3.5 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm text-center transition">
              שלח פרגון / הצעה לכלי חדש
            </Link>
          </div>

          {/* Card 2: Starter / Business Platform Plan */}
          <div className="rounded-3xl bg-gradient-to-b from-slate-900 to-sky-950/30 border border-sky-500/40 p-7 flex flex-col justify-between shadow-2xl">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center mb-4">
                <Rocket className="w-6 h-6 text-sky-400" />
              </div>
              <div className="flex items-baseline justify-between mb-2">
                <h2 className="text-2xl font-extrabold text-white">מסלול Tanami360 Pro</h2>
                <span className="text-2xl font-extrabold text-sky-400">₪190 <span className="text-xs font-normal text-slate-400">/ חודש</span></span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed mb-6">
                אירוח מנוהל, תחזוקה שוטפת, גיבויים אוטומטיים, עדכוני אבטחה וליווי טכנולוגי לפלטפורמה או למשרד האחורי שלך.
              </p>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300 mb-8">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-sky-400" /> אחסון מהיר, SSL וניטור זמינות 24/7</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-sky-400" /> גיבויים מוצפנים ועדכוני מערכת שוטפים</li>
                <li className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-400" /> תשלום מאובטח דרך Stripe (ללא התחייבות)</li>
              </ul>
            </div>
            <button onClick={handleSubscribe} disabled={loading} className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-l from-sky-500 to-indigo-600 hover:opacity-95 text-white font-bold text-sm transition disabled:opacity-50">
              {loading ? "מעביר לסליקה מאובטחת..." : "הצטרפות למסלול Pro ←"}
            </button>
          </div>
        </div>
      </main>
      <StudioLegalFooter />
    </div>
  );
}