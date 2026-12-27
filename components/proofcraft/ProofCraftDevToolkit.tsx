"use client";
import React, { useState } from "react";
import { DEV_STAGES, DEV_TOOLS } from "@/lib/proofcraft/dev-toolkit-data";
import { ExternalLink, CheckCircle2, Wrench } from "lucide-react";

export default function ProofCraftDevToolkit() {
  const [selectedStage, setSelectedStage] = useState<number>(0);
  const filtered = selectedStage === 0 ? DEV_TOOLS : DEV_TOOLS.filter((t) => t.stageNumber === selectedStage);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <Wrench className="w-5 h-5 text-sky-400" /> ארגז כלי הפיתוח והארכיטקטורה (6 שלבי בנייה)
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            המתודולוגיה וסט הכלים המלא לאפיון, עיצוב, קוד, מסדי נתונים, אבטחה והשקה — כפי שנבנו במקור ב-ProofCraft OS.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedStage(0)}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${selectedStage === 0 ? "bg-sky-600 text-white" : "bg-slate-900 text-slate-300 border border-slate-800"}`}
        >
          כל השלבים ({DEV_TOOLS.length})
        </button>
        {DEV_STAGES.map((st) => (
          <button
            key={st.num}
            type="button"
            onClick={() => setSelectedStage(st.num)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${selectedStage === st.num ? "bg-sky-600 text-white" : "bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700"}`}
          >
            {st.icon} {st.title}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-h-[760px] overflow-y-auto pl-1">
        {filtered.map((tool) => (
          <div key={tool.id} className="rounded-2xl bg-slate-900/85 border border-slate-800 p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/25">
                  שלב {tool.stageNumber} · {tool.category}
                </span>
                <a href={tool.officialUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300 font-bold">
                  <span>{tool.verificationActionLabel || "אתר רשמי"}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <h3 className="text-base font-extrabold text-white">{tool.name}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{tool.fullExplanation || tool.shortDesc}</p>
              {tool.coreCapabilities?.length > 0 && (
                <ul className="space-y-1 pt-1">
                  {tool.coreCapabilities.slice(0, 3).map((cap, idx) => (
                    <li key={idx} className="flex items-start gap-1.5 text-xs text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {tool.pricingByVolume?.[0] && (
              <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                <span>{tool.pricingByVolume[0].tier}</span>
                <span className="font-bold text-emerald-400">{tool.pricingByVolume[0].cost}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}