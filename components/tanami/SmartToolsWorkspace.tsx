"use client";
import SocialProofHub from "@/components/tanami/SocialProofHub";
import SmartBackupStudio from "@/components/tanami/SmartBackupStudio";
import SmartMessageStudio from "@/components/tanami/SmartMessageStudio";
import React, { useState, useRef } from "react";
import { FileText, Image as ImageIcon, Video, Sparkles, UploadCloud, Search, ExternalLink, RefreshCw } from "lucide-react";
import { TANAMI_TOOLS, TOOL_CATEGORIES, ToolCategory, TanamiToolItem } from "@/lib/tanami/tools-registry";
import { optimizeImagesBatch, mergePdfFiles, extractPdfPages, imagesToPdf, compressMediaClientSide, formatBytes, OptimizedImageResult } from "@/lib/tanami/media-engines";
import { StudioTopBar, StudioPromoSidebar, StudioLegalFooter } from "./StudioChrome";
import { ToolControlsPanel } from "./ToolControlsPanel";
import { ToolOutputPanel } from "./ToolOutputPanel";
import { PdfEnterpriseWorkbench } from "./PdfEnterpriseWorkbench";
import { MediaEnterpriseWorkbench } from "./MediaEnterpriseWorkbench";
import { MobileBottomDock } from "./MobileBottomDock";
import { BrandAuthoritySection } from "./BrandAuthoritySection";
import { playSensoryCue } from "@/lib/tanami/sensory-engine";

export default function SmartToolsWorkspace({ initialSlug }: { initialSlug?: string }) {
  const [cat, setCat] = useState<ToolCategory | "all">("all");
  const [q, setQ] = useState("");
  const [tool, setTool] = useState<TanamiToolItem>(TANAMI_TOOLS.find((t) => t.slug === initialSlug) || TANAMI_TOOLS[0]);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [pct, setPct] = useState(0);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const [pdfMode, setPdfMode] = useState<"merge" | "split" | "images-to-pdf">("merge");
  const [fromPage, setFromPage] = useState(1);
  const [toPage, setToPage] = useState(2);
  const [pdfRotate, setPdfRotate] = useState<0 | 90 | 180 | 270>(0);
  const [pdfWatermark, setPdfWatermark] = useState("");
  const [pdfPageNumbers, setPdfPageNumbers] = useState(false);
  const [pdfReverse, setPdfReverse] = useState(false);
  const [pdfOut, setPdfOut] = useState<{ url: string; name: string; pages: number; size: number } | null>(null);

  const [imgFormat, setImgFormat] = useState<"image/webp" | "image/jpeg" | "image/png">("image/webp");
  const [imgQuality, setImgQuality] = useState(0.8);
  const [imgMaxWidth, setImgMaxWidth] = useState(0);
  const [imgFilter, setImgFilter] = useState<"none" | "grayscale" | "high-contrast" | "bright">("none");
  const [imgResults, setImgResults] = useState<OptimizedImageResult[]>([]);
  const [zipUrl, setZipUrl] = useState<string | null>(null);

  const [mediaMode, setMediaMode] = useState<"video-compress" | "audio-only">("video-compress");
  const [targetMb, setTargetMb] = useState(15);
  const [mediaScale, setMediaScale] = useState(0.65);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);
  const [mediaOut, setMediaOut] = useState<{ url: string; name: string; orig: number; next: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const workspaceBoxRef = useRef<HTMLElement>(null);

  const resetOut = () => { setErr(null); setDone(false); setPct(0); setPdfOut(null); setImgResults([]); setZipUrl(null); setMediaOut(null); };

  const onFiles = (list: FileList | null) => {
    if (!list || !list.length) return;
    const arr = Array.from(list);
    resetOut();
    setFiles(arr);
    const t = arr[0].type;
    const auto = t === "application/pdf" ? "pdf-studio" : t.startsWith("image/") ? "image-optimizer" : (t.startsWith("video/") || t.startsWith("audio/")) ? "media-compressor" : null;
    if (auto) { const f = TANAMI_TOOLS.find((x) => x.slug === auto); if (f) setTool(f); }
  };
  const run = async () => {
    if (!files.length) { playSensoryCue("error"); return setErr("בחר או גרור קובץ תחילה."); }
    playSensoryCue("start"); setBusy(true); setErr(null); setPct(10);
    try {
      if (tool.slug === "pdf-studio") {
        const enh = { rotateDeg: pdfRotate, watermarkText: pdfWatermark, addPageNumbers: pdfPageNumbers, reverseOrder: pdfReverse }; const r = pdfMode === "images-to-pdf" ? await imagesToPdf(files, setPct, enh) : pdfMode === "merge" ? await mergePdfFiles(files, setPct, enh) : await extractPdfPages(files[0], fromPage, toPage, enh);
        setPdfOut({ url: URL.createObjectURL(r.blob), name: r.fileName, pages: r.pageCount, size: r.blob.size });
      } else if (tool.slug === "image-optimizer") {
        const r = await optimizeImagesBatch(files, { format: imgFormat, quality: imgQuality, maxWidth: imgMaxWidth > 0 ? imgMaxWidth : undefined, filterMode: imgFilter }, setPct);
        setImgResults(r.results);
        if (r.zipBlob) setZipUrl(URL.createObjectURL(r.zipBlob));
      } else if (tool.slug === "media-compressor") {
        const r = await compressMediaClientSide(files[0], { mode: mediaMode, targetSizeMb: targetMb, qualityScale: mediaScale, trimStartSec: trimStart, trimEndSec: trimEnd > 0 ? trimEnd : undefined }, setPct);
        setMediaOut({ url: URL.createObjectURL(r.blob), name: r.fileName, orig: r.originalSize, next: r.newSize });
      }
      playSensoryCue("success"); setDone(true);
      try {
        const s = JSON.parse(localStorage.getItem("tanami_tools_telemetry") || "{}");
        s[tool.slug] = (s[tool.slug] || 0) + 1;
        s.lastUsed = new Date().toISOString();
        localStorage.setItem("tanami_tools_telemetry", JSON.stringify(s));
      } catch {}
    } catch (e: unknown) { setErr(e instanceof Error ? e.message : "שגיאה בעיבוד."); }
    finally { setBusy(false); }
  };

  const shown = TANAMI_TOOLS.filter((t) => (cat === "all" || t.category === cat) && (!q.trim() || t.title.toLowerCase().includes(q.toLowerCase()) || t.shortTitle.toLowerCase().includes(q.toLowerCase())));
  const icon = (c: ToolCategory) => c === "pdf" ? <FileText className="w-5 h-5 text-sky-400" /> : c === "images" ? <ImageIcon className="w-5 h-5 text-emerald-400" /> : c === "media" ? <Video className="w-5 h-5 text-purple-400" /> : <Sparkles className="w-5 h-5 text-amber-400" />;
    const auraGlow =
    tool.category === "pdf" ? "from-sky-950/50 via-[#070B14] to-blue-950/30" :
    tool.category === "images" ? "from-emerald-950/50 via-[#070B14] to-teal-950/30" :
    tool.category === "media" ? "from-purple-950/50 via-[#070B14] to-rose-950/30" :
    "from-amber-950/45 via-[#070B14] to-orange-950/30";
  return (
    <div dir="rtl" className={`min-h-screen bg-gradient-to-br ${auraGlow} text-slate-100 pb-24 md:pb-12 transition-colors duration-700`}>
            <StudioTopBar />
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        <div className="relative overflow-hidden rounded-3xl border border-sky-500/25 bg-slate-900/80 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 p-6 sm:p-8 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-300">
                Tanami360 Studio • סביבת עבודה חכמה ומאובטחת 100% בדפדפן
              </div>
              <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight">
                אולר הכלים החכמים בחינם, כספת מוצפנת ומערכות AI לעסקים
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                עיבוד קבצי PDF, מילוי טפסים וחתימה בעברית, מחולל הודעות מקצועי וגיבוי חכם — הכל רץ מקומית בדפדפן שלך באפס העלאה לשרת, לצד אפיון ופיתוח מערכות מותאמות (עוסק פטור • 0% מע״מ).
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    playSensoryCue("click");
                    window.dispatchEvent(new CustomEvent("tanami:open-sensory-dict"));
                  }}
                  className="rounded-xl border border-sky-400/40 bg-sky-500/15 px-4 py-2.5 text-xs font-bold text-sky-200 hover:bg-sky-500/25 transition"
                >
                  📖 פתח מילון אפקטים, צלילים ופעולות המותג
                </button>
              </div>
            </div>
            <div className="lg:col-span-5 h-56 sm:h-72 lg:h-full">
              <img
                src="/brand/hero-studio.webp"
                alt="Tanami360 Studio Workspace"
                className="w-full h-full object-cover border-t lg:border-t-0 lg:border-r border-slate-800"
              />
            </div>
          </div>
        </div>
      </section>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white mb-3">אולר הכלים החכמים של <span className="bg-gradient-to-l from-sky-400 to-indigo-400 bg-clip-text text-transparent">Tanami360</span></h1>
          <p className="text-slate-400 text-sm sm:text-base">עיבוד קבצים מיידי ומאובטח בדפדפן — ללא הרשמה, ללא סימני מים, ובאפס העלאה לשרת.</p>
        </div>

        <div className="flex flex-col md:flex-row justify-between gap-3 mb-6 bg-slate-900/60 p-3.5 rounded-2xl border border-slate-800">
          <div className="flex flex-wrap gap-2">
            {TOOL_CATEGORIES.map((c) => (
              <button key={c.id} onClick={() => setCat(c.id)} className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium ${cat === c.id ? "bg-sky-600 text-white" : "bg-slate-800 text-slate-300"}`}>{c.label}</button>
            ))}
          </div>
          <div className="relative min-w-[220px]">
            <Search className="w-4 h-4 text-slate-500 absolute right-3 top-2.5" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="חיפוש כלי..." className="w-full bg-slate-950 border border-slate-700 rounded-xl pr-9 pl-3 py-1.5 text-sm text-white" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 mb-8">
          {shown.map((t) => (
            <div key={t.slug} onClick={() => { setTool(t); resetOut(); setFiles([]); if (window.innerWidth < 1024) workspaceBoxRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }} className={`cursor-pointer rounded-2xl p-4 border transition ${tool.slug === t.slug ? "bg-slate-900 border-sky-500 ring-2 ring-sky-500/20" : "bg-slate-900/40 border-slate-800 hover:border-slate-700"}`}>
              <div className="flex items-center justify-between mb-2">{icon(t.category)}{t.badge && <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-sky-300">{t.badge}</span>}</div>
              <h2 className="font-bold text-white text-sm mb-1">{t.shortTitle}</h2>
              <p className="text-xs text-slate-400 line-clamp-2">{t.description}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section ref={workspaceBoxRef} className="scroll-mt-20 lg:col-span-8 rounded-3xl bg-slate-900/70 border border-slate-800 p-6 sm:p-8 shadow-2xl">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div><span className="text-xs font-semibold text-sky-400">{tool.categoryLabel}</span><h2 className="text-xl sm:text-2xl font-bold text-white mt-1">{tool.title}</h2></div>
              {files.length > 0 && <button onClick={() => { setFiles([]); resetOut(); }} className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300"><RefreshCw className="w-3.5 h-3.5" /> איפוס</button>}
            </div>

            {tool.slug === "message-studio" ? (
              <SmartMessageStudio mode="public" />
            ) : tool.slug === "smart-backup" ? (
              <SmartBackupStudio mode="public" />
            ) : tool.isExternalPlatform ? (
              <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-8 text-center">
                <Sparkles className="w-10 h-10 text-amber-400 mx-auto mb-3" />
                <h3 className="text-xl font-bold text-white mb-2">{tool.shortTitle}</h3>
                <p className="text-sm text-slate-300 max-w-xl mx-auto mb-6">{tool.longDescription}</p>
                {tool.externalUrl && !tool.externalUrl.includes("tanami360.com#") ? <a href={tool.externalUrl}  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold"><span>כניסה לפלטפורמה החיה</span><ExternalLink className="w-4 h-4" /></a> : <button type="button" onClick={() => { window.dispatchEvent(new CustomEvent("tanami:select-platform", { detail: tool.shortTitle })); document.getElementById("studio-brief-form")?.scrollIntoView({ behavior: "smooth" }); }} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold"><span>הזמן אפיון והדגמה לפלטפורמה</span></button>}
              </div>
            ) : (
              <>
                <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFiles(e.dataTransfer.files); }} onClick={() => inputRef.current?.click()} className="cursor-pointer border-2 border-dashed border-slate-700 hover:border-sky-500 bg-slate-950/60 rounded-2xl p-8 text-center mb-6">
                  <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
                  <UploadCloud className="w-10 h-10 text-sky-400 mx-auto mb-2" />
                  <p className="text-base font-semibold text-white">לחץ לבחירת קבצים או גרור לכאן</p>
                  <p className="text-xs text-slate-400 mt-1">זיהוי אוטומטי: PDF, תמונות, או וידאו/אודיו</p>
                </div>

                {files.length > 0 && (
                  <div className="mb-6 bg-slate-950/70 rounded-xl p-3.5 border border-slate-800 text-xs space-y-1">
                    {files.map((f, i) => <div key={i} className="flex justify-between text-slate-300"><span className="truncate max-w-[75%]">{f.name}</span><span>{formatBytes(f.size)}</span></div>)}
                  </div>
                )}

                <ToolControlsPanel slug={tool.slug} pdfMode={pdfMode} setPdfMode={setPdfMode} fromPage={fromPage} setFromPage={setFromPage} toPage={toPage} setToPage={setToPage} imgFormat={imgFormat} setImgFormat={setImgFormat} imgQuality={imgQuality} setImgQuality={setImgQuality} mediaMode={mediaMode} setMediaMode={setMediaMode} targetMb={targetMb} setTargetMb={setTargetMb} pdfRotate={pdfRotate} setPdfRotate={setPdfRotate} pdfWatermark={pdfWatermark} setPdfWatermark={setPdfWatermark} pdfPageNumbers={pdfPageNumbers} setPdfPageNumbers={setPdfPageNumbers} pdfReverse={pdfReverse} setPdfReverse={setPdfReverse} imgMaxWidth={imgMaxWidth} setImgMaxWidth={setImgMaxWidth} imgFilter={imgFilter} setImgFilter={setImgFilter} mediaScale={mediaScale} setMediaScale={setMediaScale} trimStart={trimStart} setTrimStart={setTrimStart} trimEnd={trimEnd} setTrimEnd={setTrimEnd} />

                <button type="button" disabled={busy || !files.length} onClick={run} className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-l from-sky-500 to-indigo-600 disabled:opacity-40 text-white font-bold text-base shadow-lg">
                  {busy ? `מעבד בדפדפן... ${pct}%` : "הפעל עיבוד מיידי בדפדפן"}
                </button>

                {err && <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">{err}</div>}
                {tool.slug === "pdf-studio" && <PdfEnterpriseWorkbench />}
                {tool.slug === "media-compressor" && <MediaEnterpriseWorkbench />}
                {done && <ToolOutputPanel tool={tool} pdfOut={pdfOut} imgResults={imgResults} originalFiles={files} zipUrl={zipUrl} mediaOut={mediaOut} onSelectNextTool={(s) => { const n = TANAMI_TOOLS.find((x) => x.slug === s); if (n) { setTool(n); resetOut(); } }} />}
              </>
            )}
          </section>
          <div className="lg:col-span-4"><StudioPromoSidebar tool={tool} /></div>
        </div>
      </main>
      <BrandAuthoritySection />
      <SocialProofHub />
      <StudioLegalFooter />
      <MobileBottomDock activeCat={cat} onSelectCat={setCat} />
    </div>
  );
}
