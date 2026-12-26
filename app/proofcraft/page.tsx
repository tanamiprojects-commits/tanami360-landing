"use client";
import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, FolderLock, Sparkles } from "lucide-react";
import ProofCraftContextStudio from "@/components/proofcraft/ProofCraftContextStudio";
import ZeroKnowledgeVaultOS from "@/components/proofcraft/ZeroKnowledgeVaultOS";

export default function ProofCraftUnifiedPage() {
  const [tab, setTab] = useState<"context" | "vault">("context");
  return (
    <div dir="rtl" className="min-h-screen bg-[#070B14] text-slate-100 pb-20">
      <header className="border-b border-slate-800 bg-slate-950/90 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs text-sky-400 font-bold">Tanami360 Studio • פלטפורמת דגל</span>
            <h1 className="text-lg sm:text-xl font-extrabold text-white">ProofCraft OS — סטודיו הקשר וכספת Zero-Knowledge</h1>
          </div>
          <div className="flex items-center gap-2.5">
            <Link href="/dashboard" className="px-3.5 py-2 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-bold">אזור אישי</Link>
            <Link href="/" className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-sky-300"><ArrowRight className="w-4 h-4" /> חזרה לבית</Link>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        <div className="flex flex-wrap gap-3">
          <button onClick={() => setTab("context")} className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold ${tab === "context" ? "bg-sky-600 text-white" : "bg-slate-900 text-slate-300 border border-slate-800"}`}><Sparkles className="w-4 h-4" /> סטודיו הקשר ופרומפטים (Context Studio)</button>
          <button onClick={() => setTab("vault")} className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold ${tab === "vault" ? "bg-amber-500 text-slate-950" : "bg-slate-900 text-amber-300 border border-amber-500/30"}`}><FolderLock className="w-4 h-4" /> כספת מוצפנת (Zero-Knowledge Vault)</button>
        </div>
        {tab === "context" ? <ProofCraftContextStudio /> : <ZeroKnowledgeVaultOS />}
      </main>
    </div>
  );
}