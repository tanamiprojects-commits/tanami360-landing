"use client";
import React, { useState } from "react";
import { FolderLock, Sparkles, ShieldAlert, Wrench, ShieldCheck, Coins, Briefcase, BookMarked } from "lucide-react";
import ProofCraftContextStudio from "@/components/proofcraft/ProofCraftContextStudio";
import PromptLibraryHub from "@/components/proofcraft/PromptLibraryHub";
import ZeroKnowledgeVaultOS from "@/components/proofcraft/ZeroKnowledgeVaultOS";
import VaultSecurityAndBackupAcademy from "@/components/proofcraft/VaultSecurityAndBackupAcademy";
import ProofCraftDevToolkit from "@/components/proofcraft/ProofCraftDevToolkit";
import AffiliatePortfolioHub from "@/components/proofcraft/AffiliatePortfolioHub";
import BuilderPortfolioHub from "@/components/proofcraft/BuilderPortfolioHub";
import { StudioTopBar, StudioLegalFooter } from "@/components/tanami/StudioChrome";

export default function ProofCraftUnifiedPage() {
  const [tab, setTab] = useState<"context" | "prompts" | "vault" | "affiliate" | "portfolio" | "academy" | "toolkit">("context");

  return (
    <div dir="rtl" className="min-h-screen bg-[#070B14] text-slate-100 flex flex-col">
      <StudioTopBar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-8 pb-16 space-y-8">
        <div className="rounded-3xl bg-slate-900/75 border border-slate-800 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
              <ShieldCheck className="w-3.5 h-3.5" /> ProofCraft OS • סביבת עבודה, כספת ותיק הכנסות
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">סטודיו הקשר, ספריית פרומפטים, כספת מוצפנת ותיק קישורים שיתופיים</h1>
            <p className="text-sm text-slate-300 max-w-3xl">
              כל 7 המודולים המלאים של ProofCraft מאוחדים תחת Tanami360 Studio: סטודיו הקשר, ספריית פרומפטים, כספת AES-256, תיק קישורים שיתופיים להכנסות, פרופיל עסקי ותיק עבודות, אקדמיית אבטחה וארגז כלי פיתוח.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 border-b border-slate-800 pb-4">
          <button
            type="button"
            onClick={() => setTab("context")}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition ${tab === "context" ? "bg-sky-600 text-white shadow-lg shadow-sky-600/20" : "bg-slate-900 text-slate-200 border border-slate-800 hover:border-slate-700"}`}
          >
            <Sparkles className="w-4 h-4" /> סטודיו הקשר (3 תחנות)
          </button>
          <button
            type="button"
            onClick={() => setTab("prompts")}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition ${tab === "prompts" ? "bg-cyan-600 text-white shadow-lg shadow-cyan-600/20" : "bg-slate-900 text-cyan-300 border border-cyan-500/30 hover:border-cyan-500/50"}`}
          >
            <BookMarked className="w-4 h-4" /> ספריית פרומפטים ותבניות
          </button>
          <button
            type="button"
            onClick={() => setTab("vault")}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition ${tab === "vault" ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20" : "bg-slate-900 text-amber-300 border border-amber-500/30 hover:border-amber-500/50"}`}
          >
            <FolderLock className="w-4 h-4" /> כספת מוצפנת (Zero-Knowledge)
          </button>
          <button
            type="button"
            onClick={() => setTab("affiliate")}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition ${tab === "affiliate" ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/20" : "bg-slate-900 text-emerald-300 border border-emerald-500/30 hover:border-emerald-500/50"}`}
          >
            <Coins className="w-4 h-4" /> תיק קישורים שיתופיים להכנסות
          </button>
          <button
            type="button"
            onClick={() => setTab("portfolio")}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition ${tab === "portfolio" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "bg-slate-900 text-indigo-300 border border-indigo-500/30 hover:border-indigo-500/50"}`}
          >
            <Briefcase className="w-4 h-4" /> פרופיל עסקי ותיק עבודות
          </button>
          <button
            type="button"
            onClick={() => setTab("academy")}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition ${tab === "academy" ? "bg-teal-600 text-white shadow-lg shadow-teal-600/20" : "bg-slate-900 text-teal-300 border border-teal-500/30 hover:border-teal-500/50"}`}
          >
            <ShieldAlert className="w-4 h-4" /> השיטה ואקדמיית גיבוי
          </button>
          <button
            type="button"
            onClick={() => setTab("toolkit")}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition ${tab === "toolkit" ? "bg-purple-600 text-white shadow-lg shadow-purple-600/20" : "bg-slate-900 text-purple-300 border border-purple-500/30 hover:border-purple-500/50"}`}
          >
            <Wrench className="w-4 h-4" /> ארגז כלי פיתוח (6 שלבים)
          </button>
        </div>

        <div className="rounded-3xl bg-slate-900/50 border border-slate-800/90 p-4 sm:p-6">
          {tab === "context" && <ProofCraftContextStudio />}
          {tab === "prompts" && <PromptLibraryHub />}
          {tab === "vault" && <ZeroKnowledgeVaultOS />}
          {tab === "affiliate" && <AffiliatePortfolioHub />}
          {tab === "portfolio" && <BuilderPortfolioHub />}
          {tab === "academy" && <VaultSecurityAndBackupAcademy isHe={true} />}
          {tab === "toolkit" && <ProofCraftDevToolkit />}
        </div>
      </main>
      <StudioLegalFooter />
    </div>
  );
}