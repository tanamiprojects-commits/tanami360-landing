"use client";
import React, { useState } from "react";
import { FolderLock, Sparkles, ShieldAlert, Wrench, ShieldCheck } from "lucide-react";
import ProofCraftContextStudio from "@/components/proofcraft/ProofCraftContextStudio";
import ZeroKnowledgeVaultOS from "@/components/proofcraft/ZeroKnowledgeVaultOS";
import VaultSecurityAndBackupAcademy from "@/components/proofcraft/VaultSecurityAndBackupAcademy";
import ProofCraftDevToolkit from "@/components/proofcraft/ProofCraftDevToolkit";
import { StudioTopBar, StudioLegalFooter } from "@/components/tanami/StudioChrome";

export default function ProofCraftUnifiedPage() {
  const [tab, setTab] = useState<"context" | "vault" | "academy" | "toolkit">("context");

  return (
    <div dir="rtl" className="min-h-screen bg-[#070B14] text-slate-100 flex flex-col">
      <StudioTopBar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-8 pb-16 space-y-8">
        <div className="rounded-3xl bg-slate-900/75 border border-slate-800 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
              <ShieldCheck className="w-3.5 h-3.5" /> ProofCraft OS • סביבת הנדסת הקשר וכספת מוצפנת
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">סטודיו הקשר חכם, כספת Zero-Knowledge וארגז כלי פיתוח</h1>
            <p className="text-sm text-slate-300 max-w-3xl">
              כל המודולים שבנית ב-ProofCraft מאוחדים תחת Tanami360 Studio: אריזת הקשר וניקוי מפתחות API, כספת מוצפנת AES-256 בדפדפן, אקדמיית אבטחה וגיבוי וארגז כלי הפיתוח.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 border-b border-slate-800 pb-4">
          <button
            type="button"
            onClick={() => setTab("context")}
            className={`inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold transition ${tab === "context" ? "bg-sky-600 text-white shadow-lg shadow-sky-600/20" : "bg-slate-900 text-slate-200 border border-slate-800 hover:border-slate-700"}`}
          >
            <Sparkles className="w-4 h-4" /> סטודיו הקשר ופרומפטים (3 תחנות)
          </button>
          <button
            type="button"
            onClick={() => setTab("vault")}
            className={`inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold transition ${tab === "vault" ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20" : "bg-slate-900 text-amber-300 border border-amber-500/30 hover:border-amber-500/50"}`}
          >
            <FolderLock className="w-4 h-4" /> כספת מוצפנת (Zero-Knowledge Vault)
          </button>
          <button
            type="button"
            onClick={() => setTab("academy")}
            className={`inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold transition ${tab === "academy" ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/20" : "bg-slate-900 text-emerald-300 border border-emerald-500/30 hover:border-emerald-500/50"}`}
          >
            <ShieldAlert className="w-4 h-4" /> השיטה ואקדמיית גיבוי ואבטחה
          </button>
          <button
            type="button"
            onClick={() => setTab("toolkit")}
            className={`inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold transition ${tab === "toolkit" ? "bg-purple-600 text-white shadow-lg shadow-purple-600/20" : "bg-slate-900 text-purple-300 border border-purple-500/30 hover:border-purple-500/50"}`}
          >
            <Wrench className="w-4 h-4" /> ארגז כלי פיתוח (6 שלבים)
          </button>
        </div>

        <div className="rounded-3xl bg-slate-900/50 border border-slate-800/90 p-4 sm:p-6">
          {tab === "context" && <ProofCraftContextStudio />}
          {tab === "vault" && <ZeroKnowledgeVaultOS />}
          {tab === "academy" && <VaultSecurityAndBackupAcademy isHe={true} />}
          {tab === "toolkit" && <ProofCraftDevToolkit />}
        </div>
      </main>
      <StudioLegalFooter />
    </div>
  );
}