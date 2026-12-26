"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, ShieldCheck, ArrowLeft, LogOut, Wrench, Crown, CheckCircle2, LayoutDashboard } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { TANAMI_TOOLS } from "@/lib/tanami/tools-registry";
import { RightsAndGovHub } from "./RightsAndGovHub";

export function UserDashboard() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [telemetry, setTelemetry] = useState<Record<string, number>>({});
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    try {
      setTelemetry(JSON.parse(localStorage.getItem("tanami_tools_telemetry") || "{}"));
    } catch {}
    createClient().auth.getUser().then(({ data }) => {
      if (data.user?.email) {
        setUserEmail(data.user.email);
        if (data.user.email.toLowerCase().includes("admin")) setIsAdmin(true);
      }
    });
  }, []);

  const handleLogout = async () => {
    await createClient().auth.signOut();
    router.push("/");
  };

  const totalUses = Object.values(telemetry).reduce((a, b) => a + Number(b || 0), 0);

  return (
    <div dir="rtl" className="min-h-screen bg-[#070B14] text-slate-100 pb-20">
      <header className="border-b border-slate-800 bg-slate-950/90 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-sky-500/20 to-emerald-500/20 border border-sky-500/30 flex items-center justify-center">
              <LayoutDashboard className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-white">האזור האישי שלך — Tanami360</h1>
              <p className="text-xs text-slate-400">{userEmail ? `מחובר כ: ${userEmail}` : "סביבת עבודה אישית מאובטחת • עיבוד מקומי 100%"}</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            {isAdmin && (
              <Link href="/admin" className="px-3.5 py-2 rounded-xl bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold hover:bg-indigo-600/30">
                משרד אחורי מנהל
              </Link>
            )}
            <Link href="/tools" className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-sky-300">
              אולר הכלים ←
            </Link>
            {userEmail && (
              <button onClick={handleLogout} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-400 hover:text-red-400">
                <LogOut className="w-3.5 h-3.5" /> יציאה
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6">
            <div className="text-xs text-slate-400 mb-1">פעולות שביצעת בדפדפן</div>
            <div className="text-3xl font-extrabold text-emerald-400">{totalUses}</div>
            <p className="text-xs text-slate-400 mt-2 flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> אפס קבצים נשלחו לשרת</p>
          </div>
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6">
            <div className="text-xs text-slate-400 mb-1">סטטוס חשבון</div>
            <div className="text-xl font-extrabold text-white flex items-center gap-2">
              <span>{userEmail ? "חבר רשום ב-Tanami360" : "גלישה חופשית מאובטחת"}</span>
            </div>
            <Link href="/pricing" className="inline-flex items-center gap-1 text-xs text-amber-400 hover:underline mt-2">
              <Crown className="w-3.5 h-3.5" /> שדרוג למנוי Pro / תמיכה בפרויקט
            </Link>
          </div>
          <div className="bg-gradient-to-br from-sky-950/60 to-emerald-950/50 border border-sky-500/30 rounded-2xl p-6">
            <div className="text-xs text-sky-300 font-bold mb-1 flex items-center gap-1"><Sparkles className="w-3.5 h-3.5" /> רוצה מערכת כזו לעסק שלך?</div>
            <p className="text-xs text-slate-300 leading-relaxed mb-3">אנו בונים משרדים אחוריים, מחוללי PDF ואוטומציות AI מותאמות אישית.</p>
            <Link href="/#studio-services" className="inline-flex items-center gap-1 text-xs font-bold text-white bg-sky-600 hover:bg-sky-500 px-3.5 py-2 rounded-xl">
              לתיאום אפיון מקצועי <ArrowLeft className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-extrabold text-white mb-4 flex items-center gap-2"><Wrench className="w-5 h-5 text-sky-400" /> כל הכלים והפלטפורמות של Tanami360</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TANAMI_TOOLS.map((t) => (
              <Link key={t.slug} href={`/tools/${t.slug}`} className="bg-slate-900/70 hover:bg-slate-800/90 border border-slate-800 hover:border-sky-500/40 rounded-2xl p-5 transition group flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 font-semibold">{t.categoryLabel}</span>
                    <span className="text-xs text-slate-400">{Number(telemetry[t.slug] || 0)} שימושים</span>
                  </div>
                  <h3 className="font-bold text-white group-hover:text-sky-300 transition">{t.shortTitle}</h3>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{t.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-emerald-400 font-semibold">
                  <span className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> מוכן לשימוש מיידי</span>
                  <span>פתח כלי ←</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
        <div className="pt-4"><RightsAndGovHub /></div>
      </main>
    </div>
  );
}