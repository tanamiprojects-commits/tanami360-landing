import React from "react";
import Link from "next/link";
import { ArrowRight, FileSignature, Wallet, Sparkles } from "lucide-react";
import MyVaultApp from "@/components/tanami/MyVaultApp";

export const metadata = {
  title: "Tanami360 My-Vault — כספת אישית ומשרדית חכמה בהצפנת AES-256",
  description: "שמירת מיקומי חפצים, סודות מוצפנים ב-AES-256-GCM וכרטיסי שיתוף מהירים עם סנכרון ענן מאובטח.",
};

export default function MyVaultPage() {
  return (
    <main dir="rtl" className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300">
            <ArrowRight className="h-3.5 w-3.5" />
            חזרה לדף הבית של Tanami360 Studio
          </Link>
          <div className="flex flex-wrap gap-2 text-xs">
            <Link href="/tools/crypto-vaults" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-slate-300 hover:border-indigo-500/40">
              <Wallet className="h-3.5 w-3.5 text-indigo-400" /> 6 כספות הקריפטו
            </Link>
            <Link href="/smartform" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-slate-300 hover:border-indigo-500/40">
              <FileSignature className="h-3.5 w-3.5 text-emerald-400" /> SmartForm AI וחתימה
            </Link>
          </div>
        </div>

        <MyVaultApp />

        <div className="rounded-3xl border border-indigo-500/20 bg-gradient-to-l from-indigo-950/40 to-slate-900/60 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-indigo-400 shrink-0" />
            <div className="text-xs text-slate-300">
              <strong className="text-white">משרד אחורי אחוד:</strong> כל הנתונים של My-Vault מסתנכרנים אוטומטית לאזור האישי שלך ולמרכז הגיבויים של Tanami360.
            </div>
          </div>
          <Link href="/dashboard" className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500">
            מעבר לאזור האישי (Dashboard)
          </Link>
        </div>
      </div>
    </main>
  );
}