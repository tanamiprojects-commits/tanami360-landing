"use client";
import React from "react";

export interface ControlsProps {
  slug: string;
  pdfMode: "merge" | "split";
  setPdfMode: (m: "merge" | "split") => void;
  fromPage: number;
  setFromPage: (n: number) => void;
  toPage: number;
  setToPage: (n: number) => void;
  imgFormat: "image/webp" | "image/jpeg" | "image/png";
  setImgFormat: (f: "image/webp" | "image/jpeg" | "image/png") => void;
  imgQuality: number;
  setImgQuality: (q: number) => void;
  mediaMode: "video-compress" | "audio-only";
  setMediaMode: (m: "video-compress" | "audio-only") => void;
  targetMb: number;
  setTargetMb: (m: number) => void;
}

export function ToolControlsPanel(p: ControlsProps) {
  if (p.slug === "pdf-studio") {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
          <label className="block text-xs text-slate-400 mb-2">מצב פעולה</label>
          <div className="flex gap-2">
            <button type="button" onClick={() => p.setPdfMode("merge")} className={`flex-1 py-2 rounded-lg text-sm font-medium ${p.pdfMode === "merge" ? "bg-sky-600 text-white" : "bg-slate-800 text-slate-300"}`}>איחוד PDF</button>
            <button type="button" onClick={() => p.setPdfMode("split")} className={`flex-1 py-2 rounded-lg text-sm font-medium ${p.pdfMode === "split" ? "bg-sky-600 text-white" : "bg-slate-800 text-slate-300"}`}>חילוץ עמודים</button>
          </div>
        </div>
        {p.pdfMode === "split" && (
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 flex items-center gap-3">
            <div className="flex-1"><label className="block text-xs text-slate-400 mb-1">מעמוד</label><input type="number" min={1} value={p.fromPage} onChange={(e) => p.setFromPage(Number(e.target.value))} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white" /></div>
            <div className="flex-1"><label className="block text-xs text-slate-400 mb-1">עד עמוד</label><input type="number" min={1} value={p.toPage} onChange={(e) => p.setToPage(Number(e.target.value))} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white" /></div>
          </div>
        )}
      </div>
    );
  }
  if (p.slug === "image-optimizer") {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
          <label className="block text-xs text-slate-400 mb-2">פורמט יעד</label>
          <select value={p.imgFormat} onChange={(e) => p.setImgFormat(e.target.value as "image/webp" | "image/jpeg" | "image/png")} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white">
            <option value="image/webp">WebP (מהיר לאתרים)</option>
            <option value="image/jpeg">JPG (תאימות מלאה)</option>
            <option value="image/png">PNG (ללא איבוד נתונים)</option>
          </select>
        </div>
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
          <label className="block text-xs text-slate-400 mb-2">איכות: {Math.round(p.imgQuality * 100)}%</label>
          <input type="range" min={0.2} max={1} step={0.05} value={p.imgQuality} onChange={(e) => p.setImgQuality(Number(e.target.value))} className="w-full accent-sky-500 mt-2" />
        </div>
      </div>
    );
  }
  if (p.slug === "media-compressor") {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
          <label className="block text-xs text-slate-400 mb-2">סוג עיבוד</label>
          <div className="flex gap-2">
            <button type="button" onClick={() => p.setMediaMode("video-compress")} className={`flex-1 py-2 rounded-lg text-sm font-medium ${p.mediaMode === "video-compress" ? "bg-purple-600 text-white" : "bg-slate-800 text-slate-300"}`}>כיווץ וידאו</button>
            <button type="button" onClick={() => p.setMediaMode("audio-only")} className={`flex-1 py-2 rounded-lg text-sm font-medium ${p.mediaMode === "audio-only" ? "bg-purple-600 text-white" : "bg-slate-800 text-slate-300"}`}>חילוץ אודיו</button>
          </div>
        </div>
        {p.mediaMode === "video-compress" && (
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
            <label className="block text-xs text-slate-400 mb-2">גודל יעד (MB)</label>
            <input type="number" min={2} max={500} value={p.targetMb} onChange={(e) => p.setTargetMb(Number(e.target.value))} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white" />
          </div>
        )}
      </div>
    );
  }
  return null;
}