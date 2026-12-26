"use client";
import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, FileCheck2, Landmark, PenTool, ExternalLink } from "lucide-react";
import { CvBuilder } from "@/components/smartform/CvBuilder";
import { SignaturePad } from "@/components/smartform/SignaturePad";
import { RightsAndGovHub } from "@/components/tanami/RightsAndGovHub";

export default function SmartFormUnifiedPage() {
  const [tab, setTab] = useState<"cv" | "rights">("cv");
  const [sigOpen, setSigOpen] = useState(false);
  const [sigImg, setSigImg] = useState<string | null>(null);
  return (
    <div dir="rtl" className="min-h-screen bg-[#070B14] text-slate-100 pb-20">
      <header className="border-b border-slate-800 bg-slate-950/90 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs text-sky-400 font-bold">Tanami360 Studio • פלטפורמת דגל</span>
            <h1 className="text-lg sm:text-xl font-extrabold text-white">SmartForm AI — מחולל קורות חיים, חתימה דיגיטלית וזכויות</h1>
          </div>
          <div className="flex items-center gap-2.5">
            <a href={`https://forms.${"tanami360.com"}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold">מילוי טפסי PDF <ExternalLink className="w-3.5 h-3.5" /></a>
            <Link href="/" className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-sky-300"><ArrowRight className="w-4 h-4" /> חזרה לבית</Link>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2.5">
            <button onClick={() => setTab("cv")} className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold ${tab === "cv" ? "bg-sky-600 text-white" : "bg-slate-900 text-slate-300 border border-slate-800"}`}><FileCheck2 className="w-4 h-4" /> מחולל קורות חיים מקצועי</button>
            <button onClick={() => setTab("rights")} className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold ${tab === "rights" ? "bg-emerald-600 text-white" : "bg-slate-900 text-emerald-300 border border-emerald-500/30"}`}><Landmark className="w-4 h-4" /> מרכז זכויות ורשויות (2026)</button>
          </div>
          <button onClick={() => setSigOpen(true)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/15 text-amber-300 border border-amber-500/30 text-xs font-bold"><PenTool className="w-4 h-4" /> חתימה דיגיטלית מהירה</button>
        </div>
        {sigImg && <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between"><span className="text-xs text-emerald-400 font-bold">חתימה דיגיטלית נשמרה מוכנה להורדה:</span><img src={sigImg} alt="חתימה" className="h-12 bg-white rounded-lg p-1" /><a href={sigImg} download="Tanami360_Signature.png" className="text-xs text-sky-400 underline font-bold">הורד PNG</a></div>}
        {tab === "cv" ? <CvBuilder /> : <RightsAndGovHub />}
        <SignaturePad open={sigOpen} onClose={() => setSigOpen(false)} onSave={(url) => { setSigImg(url); setSigOpen(false); }} locale="he" />
      </main>
    </div>
  );
}