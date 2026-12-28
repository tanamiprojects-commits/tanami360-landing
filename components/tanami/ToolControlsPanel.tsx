"use client";
import React from "react";

export interface ControlsProps {
  slug: string;
  pdfMode: "merge" | "split" | "images-to-pdf";
  setPdfMode: (m: "merge" | "split" | "images-to-pdf") => void;
  fromPage: number;
  setFromPage: (n: number) => void;
  toPage: number;
  setToPage: (n: number) => void;
  pdfRotate?: 0 | 90 | 180 | 270;
  setPdfRotate?: (r: 0 | 90 | 180 | 270) => void;
  pdfWatermark?: string;
  setPdfWatermark?: (w: string) => void;
  pdfPageNumbers?: boolean;
  pdfReverse?: boolean;
  setPdfReverse?: (b: boolean) => void;
  imgFilter?: "none" | "grayscale" | "high-contrast" | "bright";
  setImgFilter?: (f: "none" | "grayscale" | "high-contrast" | "bright") => void;
  setPdfPageNumbers?: (b: boolean) => void;
  imgFormat: "image/webp" | "image/jpeg" | "image/png";
  setImgFormat: (f: "image/webp" | "image/jpeg" | "image/png") => void;
  imgQuality: number;
  setImgQuality: (q: number) => void;
  imgMaxWidth?: number;
  setImgMaxWidth?: (w: number) => void;
  mediaMode: "video-compress" | "audio-only";
  setMediaMode: (m: "video-compress" | "audio-only") => void;
  targetMb: number;
  setTargetMb: (m: number) => void;
  mediaScale?: number;
  setMediaScale?: (s: number) => void;
  trimStart?: number;
  setTrimStart?: (s: number) => void;
  trimEnd?: number;
  setTrimEnd?: (s: number) => void;
}

export function ToolControlsPanel(p: ControlsProps) {
  if (p.slug === "pdf-studio") {
    return (
      <div className="space-y-4 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
            <label className="block text-xs text-slate-400 mb-2">מצב פעולה ראשי</label>
            <div className="flex gap-2">
              <button type="button" onClick={() => p.setPdfMode("merge")} className={`flex-1 py-2 rounded-lg text-sm font-medium ${p.pdfMode === "merge" ? "bg-sky-600 text-white" : "bg-slate-800 text-slate-300"}`}>איחוד PDF</button>
              <button type="button" onClick={() => p.setPdfMode("split")} className={`flex-1 py-2 rounded-lg text-sm font-medium ${p.pdfMode === "split" ? "bg-sky-600 text-white" : "bg-slate-800 text-slate-300"}`}>חילוץ עמודים</button>
              <button type="button" onClick={() => p.setPdfMode("images-to-pdf")} className={`flex-1 py-2 rounded-lg text-sm font-medium ${p.pdfMode === "images-to-pdf" ? "bg-emerald-600 text-white" : "bg-slate-800 text-slate-300"}`}>תמונות ל-PDF</button>
            </div>
          </div>
          {p.pdfMode === "split" ? (
            <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 flex items-center gap-3">
              <div className="flex-1"><label className="block text-xs text-slate-400 mb-1">מעמוד</label><input type="number" min={1} value={p.fromPage} onChange={(e) => p.setFromPage(Number(e.target.value))} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white" /></div>
              <div className="flex-1"><label className="block text-xs text-slate-400 mb-1">עד עמוד</label><input type="number" min={1} value={p.toPage} onChange={(e) => p.setToPage(Number(e.target.value))} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white" /></div>
            </div>
          ) : (
            <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
              <label className="block text-xs text-slate-400 mb-2">סיבוב כל העמודים</label>
              <select value={p.pdfRotate ?? 0} onChange={(e) => p.setPdfRotate?.(Number(e.target.value) as 0 | 90 | 180 | 270)} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white">
                <option value={0}>ללא סיבוב (0°)</option>
                <option value={90}>סיבוב 90° עם השעון</option>
                <option value={180}>היפוך 180°</option>
                <option value={270}>סיבוב 270° נגד השעון</option>
              </select>
            </div>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
            <label className="block text-xs text-slate-400 mb-1.5">חותמת מים (Watermark באנגלית/מספרים על כל עמוד)</label>
            <input type="text" value={p.pdfWatermark ?? ""} onChange={(e) => p.setPdfWatermark?.(e.target.value)} placeholder="למשל: CONFIDENTIAL - TANAMI360" className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white placeholder-slate-500" />
          </div>
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-white">מספור עמודים אוטומטי בתחתית</div>
              <div className="text-[11px] text-slate-400">מוסיף Page X / Y • <button type="button" onClick={() => p.setPdfReverse?.(!p.pdfReverse)} className="text-sky-400 underline">{p.pdfReverse ? "סדר הפוך פעיל ✓" : "הפוך סדר עמודים"}</button></div>
            </div>
            <input type="checkbox" checked={Boolean(p.pdfPageNumbers)} onChange={(e) => p.setPdfPageNumbers?.(e.target.checked)} className="h-5 w-5 accent-sky-500 rounded cursor-pointer" />
          </div>
        </div>
      </div>
    );
  }
  if (p.slug === "image-optimizer") {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
          <label className="block text-xs text-slate-400 mb-2">פורמט יעד (כולל הסרת EXIF לפרטיות)</label>
          <select value={p.imgFormat} onChange={(e) => p.setImgFormat(e.target.value as "image/webp" | "image/jpeg" | "image/png")} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white">
            <option value="image/webp">WebP (מהיר לאתרים)</option>
            <option value="image/jpeg">JPG (תאימות מלאה)</option>
            <option value="image/png">PNG (ללא איבוד נתונים)</option>
          </select>
        </div>
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
          <label className="block text-xs text-slate-400 mb-2">רוחב מקסימלי (Resize חכם)</label>
          <select value={p.imgMaxWidth ?? 0} onChange={(e) => p.setImgMaxWidth?.(Number(e.target.value))} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white">
            <option value={0}>גודל מקורי (ללא הקטנה)</option>
            <option value={1920}>Full HD (עד 1920px)</option>
            <option value={1280}>Web / Blog (עד 1280px)</option>
            <option value={800}>Mobile / WhatsApp (עד 800px)</option>
          </select>
        </div>
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
          <label className="block text-xs text-slate-400 mb-1">איכות: {Math.round(p.imgQuality * 100)}% • פילטר Pro:</label>
          <select value={p.imgFilter ?? "none"} onChange={(e) => p.setImgFilter?.(e.target.value as "none" | "grayscale" | "high-contrast" | "bright")} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white mb-1.5"><option value="none">טבעי (ללא פילטר)</option><option value="grayscale">שחור-לבן חד (מסמכים/סריקות)</option><option value="high-contrast">ניגודיות גבוהה (Pro Contrast)</option><option value="bright">הבהרה וריכוך (Studio Bright)</option></select>
          <input type="range" min={0.2} max={1} step={0.05} value={p.imgQuality} onChange={(e) => p.setImgQuality(Number(e.target.value))} className="w-full accent-sky-500 mt-2" />
        </div>
      </div>
    );
  }
  if (p.slug === "media-compressor") {
    return (
      <div className="space-y-4 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
            <label className="block text-xs text-slate-400 mb-2">סוג עיבוד</label>
            <div className="flex gap-2">
              <button type="button" onClick={() => p.setMediaMode("video-compress")} className={`flex-1 py-2 rounded-lg text-sm font-medium ${p.mediaMode === "video-compress" ? "bg-purple-600 text-white" : "bg-slate-800 text-slate-300"}`}>כיווץ וידאו</button>
              <button type="button" onClick={() => p.setMediaMode("audio-only")} className={`flex-1 py-2 rounded-lg text-sm font-medium ${p.mediaMode === "audio-only" ? "bg-purple-600 text-white" : "bg-slate-800 text-slate-300"}`}>חילוץ אודיו</button>
            </div>
          </div>
          {p.mediaMode === "video-compress" && (
            <>
              <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
                <label className="block text-xs text-slate-400 mb-2">גודל יעד (MB)</label>
                <input type="number" min={2} max={500} value={p.targetMb} onChange={(e) => p.setTargetMb(Number(e.target.value))} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white" />
              </div>
              <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
                <label className="block text-xs text-slate-400 mb-2">רזולוציית פלט</label>
                <select value={p.mediaScale ?? 0.65} onChange={(e) => p.setMediaScale?.(Number(e.target.value))} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white">
                  <option value={1}>100% רזולוציה מקורית</option>
                  <option value={0.75}>75% HD מאוזן</option>
                  <option value={0.5}>50% קומפקטי (מהיר לוואטסאפ)</option>
                </select>
              </div>
            </>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
            <label className="block text-xs text-slate-400 mb-1">חיתוך התחלה (Trim Start בשניות)</label>
            <input type="number" min={0} step={1} value={p.trimStart ?? 0} onChange={(e) => p.setTrimStart?.(Number(e.target.value))} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white" />
          </div>
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
            <label className="block text-xs text-slate-400 mb-1">חיתוך סיום (Trim End בשניות — 0 = עד הסוף)</label>
            <input type="number" min={0} step={1} value={p.trimEnd ?? 0} onChange={(e) => p.setTrimEnd?.(Number(e.target.value))} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white" />
          </div>
        </div>
      </div>
    );
  }
  return null;
}