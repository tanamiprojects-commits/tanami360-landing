"use client";
import React from "react";
import Link from "next/link";
import { CheckCircle2, Download, Coffee, ArrowLeft } from "lucide-react";
import { OptimizedImageResult, formatBytes } from "@/lib/tanami/media-engines";
import { TanamiToolItem } from "@/lib/tanami/tools-registry";

export interface OutputProps {
  tool: TanamiToolItem;
  pdfOut: { url: string; name: string; pages: number; size: number } | null;
  imgResults: OptimizedImageResult[];
  zipUrl: string | null;
  mediaOut: { url: string; name: string; orig: number; next: number } | null;
  onSelectNextTool: (slug: string) => void;
}

export function ToolOutputPanel({ tool, pdfOut, imgResults, zipUrl, mediaOut, onSelectNextTool }: OutputProps) {
  return (
    <div className="mt-8 p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
      <div className="flex items-center gap-2 text-emerald-400 font-bold text-lg mb-4">
        <CheckCircle2 className="w-6 h-6" />
        <span>העיבוד הושלם בהצלחה בתוך הדפדפן!</span>
      </div>

      {pdfOut && (
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800">
          <div>
            <p className="font-semibold text-white">{pdfOut.name}</p>
            <p className="text-xs text-slate-400">{pdfOut.pages} עמודים • {formatBytes(pdfOut.size)}</p>
          </div>
          <a href={pdfOut.url} download={pdfOut.name} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm">
            <Download className="w-4 h-4" /> הורד PDF מוכן
          </a>
        </div>
      )}

      {imgResults.length > 0 && (
        <div className="space-y-3">
          {zipUrl && (
            <a href={zipUrl} download={`Tanami360_Images_${Date.now()}.zip`} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm">
              <Download className="w-4 h-4" /> הורד הכל כקובץ ZIP ({imgResults.length})
            </a>
          )}
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {imgResults.map((r, i) => (
              <div key={i} className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800 text-sm">
                <div>
                  <p className="font-medium text-white">{r.newName}</p>
                  <p className="text-xs text-slate-400">{formatBytes(r.originalSize)} → <span className="text-emerald-400 font-semibold">{formatBytes(r.newSize)} (-{r.savedPercent}%)</span></p>
                </div>
                <a href={r.previewUrl} download={r.newName} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-400 text-xs font-semibold">הורדה</a>
              </div>
            ))}
          </div>
        </div>
      )}

      {mediaOut && (
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800">
          <div>
            <p className="font-semibold text-white">{mediaOut.name}</p>
            <p className="text-xs text-slate-400">{formatBytes(mediaOut.orig)} → <span className="text-emerald-400 font-semibold">{formatBytes(mediaOut.next)}</span></p>
          </div>
          <a href={mediaOut.url} download={mediaOut.name} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm">
            <Download className="w-4 h-4" /> הורד קובץ מוכן
          </a>
        </div>
      )}

      <div className="mt-6 pt-5 border-t border-emerald-500/20 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {tool.nextStepSlug && (
          <button type="button" onClick={() => onSelectNextTool(tool.nextStepSlug!)} className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-sky-300 border border-sky-500/30 text-xs sm:text-sm font-medium transition">
            <span>{tool.nextStepLabel}</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}
        <Link href="/pricing" className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs sm:text-sm font-semibold transition">
          <Coffee className="w-4 h-4" />
          <span>חסכנו לך זמן? הזמן את המפתח לקפה ☕</span>
        </Link>
      </div>
    </div>
  );
}