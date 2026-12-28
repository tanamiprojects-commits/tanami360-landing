"use client";

import React, { useState } from "react";
import { PDFDocument, degrees } from "pdf-lib";
import { createWorker } from "tesseract.js";
import {
  FileText, ScanText, GitCompare, Trash2, RotateCw,
  Download, Copy, Check, Layers, ShieldCheck,
} from "lucide-react";
import { playSensoryCue } from "@/lib/tanami/sensory-engine";
import { createDemoPdfFile } from "@/lib/tanami/demo-pdf-generator";

interface PageMeta {
  index: number;
  width: number;
  height: number;
  rotation: number;
  selected: boolean;
}

export function PdfEnterpriseWorkbench() {
  const [activeTab, setActiveTab] = useState<"organizer" | "ocr" | "diff">("organizer");

  // 1. Visual Page Organizer state
  const [orgFile, setOrgFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PageMeta[]>([]);
  const [orgBusy, setOrgBusy] = useState(false);

  // 2. OCR state
  const [ocrText, setOcrText] = useState("");
  const [ocrBusy, setOcrBusy] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrLang, setOcrLang] = useState<"heb+eng" | "heb" | "eng">("heb+eng");
  const [copiedOcr, setCopiedOcr] = useState(false);

  // 3. Contract Diff state
  const [docA, setDocA] = useState("");
  const [docB, setDocB] = useState("");

  const handleLoadOrganizerPdf = async (file: File) => {
    try {
      playSensoryCue("start");
      setOrgBusy(true);
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      const list: PageMeta[] = doc.getPages().map((p, i) => {
        const { width, height } = p.getSize();
        return {
          index: i,
          width: Math.round(width),
          height: Math.round(height),
          rotation: 0,
          selected: true,
        };
      });
      setOrgFile(file);
      setPages(list);
      playSensoryCue("success");
    } catch {
      playSensoryCue("error");
    } finally {
      setOrgBusy(false);
    }
  };

  const loadStudioDemoMode = async () => {
    const demoPdf = await createDemoPdfFile("studio");
    await handleLoadOrganizerPdf(demoPdf);
    setDocA("1. תקופת ההתקשרות הינה ל-12 חודשים בלבד ללא חידוש אוטומטי.\n2. התשלום יבוצע תוך 30 יום ממועד הפקת חשבונית.\n3. סודיות מוחלטת תחול על הצדדים.");
    setDocB("1. תקופת ההתקשרות הינה ל-12 חודשים ותתחדש אוטומטית לשנה נוספת אלא אם ניתנה הודעה 60 יום מראש.\n2. התשלום יבוצע תוך 30 יום ממועד הפקת חשבונית.\n3. קנס יציאה מוקדמת יעמוד על 3 חודשי שירות.");
  };

  const togglePageSelect = (idx: number) => {
    playSensoryCue("click");
    setPages((prev) => prev.map((p) => (p.index === idx ? { ...p, selected: !p.selected } : p)));
  };

  const rotateSinglePage = (idx: number) => {
    playSensoryCue("click");
    setPages((prev) =>
      prev.map((p) => (p.index === idx ? { ...p, rotation: (p.rotation + 90) % 360 } : p))
    );
  };

  const exportOrganizedPdf = async () => {
    if (!orgFile) return;
    const chosen = pages.filter((p) => p.selected);
    if (chosen.length === 0) {
      playSensoryCue("error");
      return;
    }
    try {
      playSensoryCue("start");
      setOrgBusy(true);
      const buf = await orgFile.arrayBuffer();
      const srcDoc = await PDFDocument.load(buf);
      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(
        srcDoc,
        chosen.map((c) => c.index)
      );
      copied.forEach((page, i) => {
        if (chosen[i].rotation !== 0) {
          const cur = page.getRotation().angle;
          page.setRotation(degrees((cur + chosen[i].rotation) % 360));
        }
        outDoc.addPage(page);
      });
      const bytes = await outDoc.save();
      const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${orgFile.name.replace(/\.pdf$/i, "")}_Organized_Tanami360.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      playSensoryCue("success");
    } catch {
      playSensoryCue("error");
    } finally {
      setOrgBusy(false);
    }
  };

  const handleRunOcr = async (file: File) => {
    try {
      playSensoryCue("start");
      setOcrBusy(true);
      setOcrProgress(15);
      setOcrText("");
      const worker = await createWorker(ocrLang, 1, {
        logger: (m) => {
          if (m.status === "recognizing text" && typeof m.progress === "number") {
            setOcrProgress(Math.max(20, Math.round(m.progress * 100)));
          }
        },
      });
      const { data } = await worker.recognize(file);
      await worker.terminate();
      setOcrText(data.text || "לא זוהה טקסט ברור בתמונה.");
      setOcrProgress(100);
      playSensoryCue("success");
    } catch {
      playSensoryCue("error");
      setOcrText("שגיאה בהפעלת מנוע ה-OCR. נסה קובץ תמונה ברור יותר (PNG/JPG).");
    } finally {
      setOcrBusy(false);
    }
  };

  const diffLines = React.useMemo(() => {
    const aLines = docA.split("\n").map((l) => l.trim()).filter(Boolean);
    const bLines = docB.split("\n").map((l) => l.trim()).filter(Boolean);
    const removed = aLines.filter((l) => !bLines.includes(l));
    const added = bLines.filter((l) => !aLines.includes(l));
    return { removed, added };
  }, [docA, docB]);
  return (
    <div dir="rtl" className="mt-8 rounded-2xl border border-sky-500/30 bg-slate-950/90 p-5 space-y-4 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <div className="text-xs font-bold text-sky-400">PDF Studio Enterprise • מודולים מתקדמים</div>
          <h3 className="text-base font-extrabold text-white">ניהול עמודים סלקטיבי, OCR בעברית/אנגלית והשוואת חוזים</h3>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={loadStudioDemoMode} className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 px-3 py-1.5 text-xs font-extrabold text-amber-300 hover:bg-amber-500/25 transition">התנסות ב-5 שניות (טען מסמך הדגמה)</button>
          <button
            type="button"
            onClick={() => { playSensoryCue("click"); setActiveTab("organizer"); }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              activeTab === "organizer" ? "bg-sky-500 text-slate-950" : "bg-slate-900 text-slate-300 border border-slate-700"
            }`}
          >
            <Layers className="h-3.5 w-3.5" /> מנהל עמודים סלקטיבי
          </button>
          <button
            type="button"
            onClick={() => { playSensoryCue("click"); setActiveTab("ocr"); }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              activeTab === "ocr" ? "bg-emerald-500 text-slate-950" : "bg-slate-900 text-slate-300 border border-slate-700"
            }`}
          >
            <ScanText className="h-3.5 w-3.5" /> חילוץ טקסט OCR (עברית/אנגלית)
          </button>
          <button
            type="button"
            onClick={() => { playSensoryCue("click"); setActiveTab("diff"); }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              activeTab === "diff" ? "bg-amber-500 text-slate-950" : "bg-slate-900 text-slate-300 border border-slate-700"
            }`}
          >
            <GitCompare className="h-3.5 w-3.5" /> השוואת חוזים וגרסאות
          </button>
        </div>
      </div>

      {activeTab === "organizer" && (
        <div className="space-y-4">
          <label className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-700 hover:border-sky-500 bg-slate-900/70 p-4 text-xs font-bold text-white cursor-pointer">
            <FileText className="h-4 w-4 text-sky-400" />
            <span>{orgFile ? `נטען: ${orgFile.name} (${pages.length} עמודים)` : "בחר קובץ PDF לפירוק, סיבוב פרטני ומחיקת עמודים מיותרים"}</span>
            <input
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleLoadOrganizerPdf(f); }}
            />
          </label>

          {pages.length > 0 && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                {pages.map((p) => (
                  <div
                    key={p.index}
                    className={`rounded-xl border p-2.5 text-center space-y-2 transition ${
                      p.selected ? "border-sky-400/60 bg-slate-900" : "border-rose-500/40 bg-rose-950/20 opacity-60"
                    }`}
                  >
                    <div className="text-xs font-black text-white">עמוד {p.index + 1}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{p.width}x{p.height}pt</div>
                    {p.rotation > 0 && <div className="text-[10px] text-amber-300">מסובב {p.rotation}°</div>}
                    <div className="flex items-center justify-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => rotateSinglePage(p.index)}
                        className="rounded-lg bg-slate-800 hover:bg-slate-700 p-1.5 text-sky-300"
                        title="סובב עמוד ב-90°"
                      >
                        <RotateCw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePageSelect(p.index)}
                        className={`rounded-lg p-1.5 ${p.selected ? "bg-rose-500/20 text-rose-300" : "bg-emerald-500/20 text-emerald-300"}`}
                        title={p.selected ? "הסר עמוד" : "החזר עמוד"}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                disabled={orgBusy}
                onClick={exportOrganizedPdf}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-2.5 text-xs font-black text-white"
              >
                <Download className="h-4 w-4" />
                <span>ייצא PDF מעודכן ({pages.filter((p) => p.selected).length} עמודים נבחרים)</span>
              </button>
            </>
          )}
        </div>
      )}

      {activeTab === "ocr" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={ocrLang}
              onChange={(e) => setOcrLang(e.target.value as "heb+eng" | "heb" | "eng")}
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
            >
              <option value="heb+eng">עברית + אנגלית (מומלץ לחשבוניות וחוזים)</option>
              <option value="heb">עברית בלבד</option>
              <option value="eng">אנגלית בלבד</option>
            </select>

            <label className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-bold text-white cursor-pointer">
              <ScanText className="h-4 w-4" />
              <span>{ocrBusy ? `מפענח טקסט בדפדפן... ${ocrProgress}%` : "בחר צילום מסמך / חשבונית לחילוץ טקסט"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                disabled={ocrBusy}
                onChange={(e) => { const f = e.target.files?.[0]; if (f) handleRunOcr(f); }}
              />
            </label>
          </div>

          {ocrText && (
            <div className="space-y-2">
              <textarea
                rows={6}
                value={ocrText}
                onChange={(e) => setOcrText(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-xs leading-relaxed text-slate-100"
              />
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(ocrText);
                  playSensoryCue("success");
                  setCopiedOcr(true);
                  setTimeout(() => setCopiedOcr(false), 2000);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-slate-950"
              >
                {copiedOcr ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedOcr ? "הטקסט הועתק!" : "העתק טקסט שחולץ"}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === "diff" && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">גרסה מקורית (חוזה / הצעת מחיר א׳):</label>
              <textarea
                rows={5}
                value={docA}
                onChange={(e) => setDocA(e.target.value)}
                placeholder="הדבק כאן את הטקסט של הגרסה הראשונה..."
                className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">גרסה מעודכנת (חוזה / הצעת מחיר ב׳):</label>
              <textarea
                rows={5}
                value={docB}
                onChange={(e) => setDocB(e.target.value)}
                placeholder="הדבק כאן את הטקסט של הגרסה השנייה להשוואה..."
                className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-xs text-white"
              />
            </div>
          </div>

          {(docA.trim() || docB.trim()) && (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-3 space-y-1.5 text-xs">
              <div className="font-bold text-slate-200">
                תוצאות השוואה: <span className="text-emerald-400">{diffLines.added.length} תוספות</span> •{" "}
                <span className="text-rose-400">{diffLines.removed.length} מחיקות</span>
              </div>
              {diffLines.added.map((l, i) => (
                <div key={`a_${i}`} className="rounded bg-emerald-950/40 px-2.5 py-1 text-emerald-300">+ {l}</div>
              ))}
              {diffLines.removed.map((l, i) => (
                <div key={`r_${i}`} className="rounded bg-rose-950/40 px-2.5 py-1 text-rose-300 line-through">- {l}</div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="flex items-center gap-1.5 text-[11px] text-slate-400 pt-1">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
        כל מודולי ה-OCR, פירוק העמודים והשוואת המסמכים רצים 100% בדפדפן (Zero-Server Upload).
      </div>
    </div>
  );
}