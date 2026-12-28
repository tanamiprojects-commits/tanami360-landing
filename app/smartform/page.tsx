"use client";
import React, { useState } from "react";
import { FileCheck2, Landmark, PenTool, FileUp, ShieldCheck } from "lucide-react";
import SmartFormUpload from "@/components/smartform/SmartFormUpload";
import { SmartAcroFormAutoFiller } from "@/components/smartform/SmartAcroFormAutoFiller";
import { CvBuilder } from "@/components/smartform/CvBuilder";
import { SignaturePad } from "@/components/smartform/SignaturePad";
import { RightsAndGovHub } from "@/components/tanami/RightsAndGovHub";
import { StudioTopBar, StudioLegalFooter } from "@/components/tanami/StudioChrome";
import { playSensoryCue } from "@/lib/tanami/sensory-engine";

export default function SmartFormUnifiedPage() {
  const [tab, setTab] = useState<"pdf" | "cv" | "rights">("pdf");
  const [sigOpen, setSigOpen] = useState(false);
  const [sigImg, setSigImg] = useState<string | null>(null);

  return (
    <div dir="rtl" className="min-h-screen bg-[#070B14] text-slate-100 flex flex-col">
      <StudioTopBar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-8 pb-16 space-y-8">
        <div className="rounded-3xl bg-slate-900/75 border border-slate-800 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <img src="/brand/tanami360_platforms.jpg" alt="SmartForm AI" className="w-full lg:w-56 h-36 rounded-2xl object-cover border border-sky-500/30 shadow-lg shrink-0" />
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
              <ShieldCheck className="w-3.5 h-3.5" /> SmartForm AI • עיבוד 100% מקומי בדפדפן
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">מילוי טפסי PDF, מחולל קורות חיים ומרכז זכויות</h1>
            <p className="text-sm text-slate-300 max-w-2xl">
              העלה כל מסמך PDF או צילום טופס, הקלד בעברית מימין לשמאל (RTL), חתום דיגיטלית והורד קובץ מוכן — בלי להעלות מידע רגיש לשרת.
            </p>
          </div>
          <button
            type="button"
            onClick={() => { playSensoryCue("start"); setSigOpen(true); }}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm shadow-lg transition shrink-0"
          >
            <PenTool className="w-4 h-4" /> יצירת חתימה דיגיטלית
          </button>
        </div>

        <div className="flex flex-wrap gap-3 border-b border-slate-800 pb-4">
          <button
            type="button"
            onClick={() => setTab("pdf")}
            className={`inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold transition ${tab === "pdf" ? "bg-sky-600 text-white shadow-lg shadow-sky-600/20" : "bg-slate-900 text-slate-200 border border-slate-800 hover:border-slate-700"}`}
          >
            <FileUp className="w-4 h-4" /> מילוי טפסים על גבי PDF ותמונה
          </button>
          <button
            type="button"
            onClick={() => setTab("cv")}
            className={`inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold transition ${tab === "cv" ? "bg-sky-600 text-white shadow-lg shadow-sky-600/20" : "bg-slate-900 text-slate-200 border border-slate-800 hover:border-slate-700"}`}
          >
            <FileCheck2 className="w-4 h-4" /> מחולל קורות חיים מקצועי
          </button>
          <button
            type="button"
            onClick={() => setTab("rights")}
            className={`inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold transition ${tab === "rights" ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/20" : "bg-slate-900 text-emerald-300 border border-emerald-500/30 hover:border-emerald-500/50"}`}
          >
            <Landmark className="w-4 h-4" /> מרכז זכויות ורשויות (2026)
          </button>
        </div>

        {sigImg && (
          <div className="bg-slate-900/90 border border-emerald-500/35 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <span className="text-sm text-emerald-300 font-bold">חתימה דיגיטלית מוכנה להורדה ושיבוץ בטופס:</span>
            <div className="flex items-center gap-4">
              <img src={sigImg} alt="חתימה דיגיטלית" className="h-12 bg-white rounded-xl p-1.5" />
              <a href={sigImg} download="Tanami360_Signature.png" className="px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold hover:bg-sky-500">
                הורד קובץ PNG
              </a>
            </div>
          </div>
        )}

        <div className="rounded-3xl bg-slate-900/50 border border-slate-800/90 p-4 sm:p-6">
          {tab === "pdf" && (<><SmartFormUpload /><SmartAcroFormAutoFiller /></>)}
          {tab === "cv" && <CvBuilder />}
          {tab === "rights" && <RightsAndGovHub />}
        </div>

        <SignaturePad open={sigOpen} onClose={() => setSigOpen(false)} onSave={(url) => { setSigImg(url); setSigOpen(false); }} locale="he" />
      </main>
      <StudioLegalFooter />
    </div>
  );
}