"use client";
import { LiveBrandFeedAndCommunity } from "@/components/tanami/LiveBrandPublicWidgets";
import SocialProofHub from "@/components/tanami/SocialProofHub";
import SmartBackupStudio from "@/components/tanami/SmartBackupStudio";
import SmartMessageStudio from "@/components/tanami/SmartMessageStudio";
import DigitalSignatureVaultStudio from "@/components/tanami/DigitalSignatureVaultStudio";
import BusinessDocumentStudio from "@/components/tanami/BusinessDocumentStudio";
import HebrewAiEditorStudio from "@/components/tanami/HebrewAiEditorStudio";
import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { FileText, Image as ImageIcon, Video, Sparkles, UploadCloud, Search, ExternalLink, RefreshCw, XCircle, CheckCircle2, Lock } from "lucide-react";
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
import { checkToolQuota, recordToolUsage, type ExtendedMonetizationConfig } from "@/lib/tanami/usage-and-billing";

export default function SmartToolsWorkspace({ initialSlug }: { initialSlug?: string }) {
  const [cat, setCat] = useState<ToolCategory | "all">("all");
  const [q, setQ] = useState("");
  const [tool, setTool] = useState<TanamiToolItem>(TANAMI_TOOLS.find((t) => t.slug === initialSlug) || TANAMI_TOOLS[0]);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [pct, setPct] = useState(0);
  const [err, setErr] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [monetization, setMonetization] = useState<ExtendedMonetizationConfig | null>(null);
  const [isProUser, setIsProUser] = useState(false);
  const cancelledRef = useRef(false);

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

  useEffect(() => {
    fetch("/api/reviews")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.monetization) setMonetization(d.monetization);
      })
      .catch(() => {});
    fetch("/api/user/workspace")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.workspace?.proStatus && d.workspace.proStatus !== "free") setIsProUser(true);
      })
      .catch(() => {});
  }, []);

  const resetOut = () => {
    cancelledRef.current = false;
    setErr(null);
    setSuccessBanner(null);
    setDone(false);
    setPct(0);
    setPdfOut(null);
    setImgResults([]);
    setZipUrl(null);
    setMediaOut(null);
  };

  const cancelProcessing = () => {
    cancelledRef.current = true;
    setBusy(false);
    setPct(0);
    setErr("הפעולה בוטלה לבקשתך.");
  };
  const onFiles = (list: FileList | null) => {
    if (!list || !list.length) return;
    const arr = Array.from(list);
    resetOut();
    setFiles(arr);
    const t = arr[0].type;
    const auto = t === "application/pdf" ? "pdf-studio" : t.startsWith("image/") ? "image-optimizer" : (t.startsWith("video/") || t.startsWith("audio/")) ? "media-compressor" : null;
    if (auto) { const f = TANAMI_TOOLS.find((x) => x.slug === auto); if (f) setTool(f); }
  };

  const quota = checkToolQuota(tool.slug, monetization, isProUser);

  const run = async () => {
    if (!files.length) { playSensoryCue("error"); return setErr("בחר או גרור קובץ תחילה."); }
    if (!quota.allowed) { playSensoryCue("error"); return setErr(quota.reason || "הגעת למכסה החינמית היומית."); }
    cancelledRef.current = false;
    playSensoryCue("start");
    setBusy(true);
    setErr(null);
    setSuccessBanner(null);
    setPct(10);
    const safeProgress = (v: number) => { if (!cancelledRef.current) setPct(v); };

    try {
      if (tool.slug === "pdf-studio") {
        const enh = { rotateDeg: pdfRotate, watermarkText: pdfWatermark, addPageNumbers: pdfPageNumbers, reverseOrder: pdfReverse };
        const r = pdfMode === "images-to-pdf" ? await imagesToPdf(files, safeProgress, enh) : pdfMode === "merge" ? await mergePdfFiles(files, safeProgress, enh) : await extractPdfPages(files[0], fromPage, toPage, enh);
        if (cancelledRef.current) return;
        setPdfOut({ url: URL.createObjectURL(r.blob), name: r.fileName, pages: r.pageCount, size: r.blob.size });
        recordToolUsage("pdf-studio", "סטודיו PDF מקומי", `עיבוד ${r.fileName} (${r.pageCount} עמ׳)`, Math.round(r.blob.size / 1024));
      } else if (tool.slug === "image-optimizer") {
        const r = await optimizeImagesBatch(files, { format: imgFormat, quality: imgQuality, maxWidth: imgMaxWidth > 0 ? imgMaxWidth : undefined, filterMode: imgFilter }, safeProgress);
        if (cancelledRef.current) return;
        setImgResults(r.results);
        if (r.zipBlob) setZipUrl(URL.createObjectURL(r.zipBlob));
        recordToolUsage("image-optimizer", "מכווץ וממיר תמונות", `אופטימיזציה ל-${r.results.length} תמונות`);
      } else if (tool.slug === "media-compressor") {
        const r = await compressMediaClientSide(files[0], { mode: mediaMode, targetSizeMb: targetMb, qualityScale: mediaScale, trimStartSec: trimStart, trimEndSec: trimEnd > 0 ? trimEnd : undefined }, safeProgress);
        if (cancelledRef.current) return;
        setMediaOut({ url: URL.createObjectURL(r.blob), name: r.fileName, orig: r.originalSize, next: r.newSize });
        recordToolUsage("media-compressor", "מכווץ וידאו ו-MP3", `כיווץ ${r.fileName}`, Math.round(r.newSize / 1024));
      }
      if (!cancelledRef.current) {
        playSensoryCue("success");
        setPct(100);
        setDone(true);
        setSuccessBanner("העיבוד הושלם בהצלחה! הקובץ מוכן להורדה מיידית ותועד בהיסטוריית השימוש.");
      }
    } catch (e: unknown) {
      if (!cancelledRef.current) {
        playSensoryCue("error");
        setErr(e instanceof Error ? e.message : "שגיאה בעיבוד הקובץ.");
      }
    } finally {
      if (!cancelledRef.current) setBusy(false);
    }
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
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/80 mb-8 shadow-2xl">
          <img
            src={tool.slug === "message-studio" ? "/images/studio/tab-messages-hero.jpg" : "/images/studio/tab-work-tools-hero.jpg"}
            alt={tool.slug === "message-studio" ? "מחולל מסרים חכם Tanami360" : "אולר כלי עבודה חכמים Tanami360"}
            className="w-full h-48 sm:h-60 object-cover object-left opacity-95"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-[#070B14] via-[#070B14]/85 to-transparent flex flex-col justify-center p-6 sm:p-10">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/15 px-3 py-1 text-xs font-bold text-sky-300 mb-2">
              {tool.slug === "message-studio" ? "תקשורת שיווקית ותפעולית חכמה" : "100% עיבוד מקומי בדפדפן • אפס העלאה לשרת"}
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white mb-2 max-w-2xl">
              {tool.slug === "message-studio" ? (
                <>מחולל המסרים והתבניות של <span className="text-amber-400">Tanami360</span></>
              ) : (
                <>אולר הכלים החכמים של <span className="bg-gradient-to-l from-sky-400 to-indigo-400 bg-clip-text text-transparent">Tanami360</span></>
              )}
            </h1>
            <p className="text-slate-300 text-xs sm:text-base max-w-xl leading-relaxed">
              {tool.slug === "message-studio"
                ? "ניסוח הודעות וואטסאפ, מיילים עסקיים, מענה ללקוחות וסיכומים מקצועיים בעברית תוך שניות."
                : "עיבוד קבצים מיידי ומאובטח בדפדפן, חתימה דיגיטלית, מחולל מסמכים וכלי AI בעברית — בפרטיות מלאה."}
            </p>
          </div>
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
          {shown.map((t) => (
            <div key={t.slug} onClick={() => { setTool(t); resetOut(); setFiles([]); workspaceBoxRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); }} className={`cursor-pointer rounded-2xl p-5 border transition shadow-md ${tool.slug === t.slug ? "bg-slate-900 border-sky-500 ring-2 ring-sky-500/20" : "bg-slate-900/40 border-slate-800 hover:border-slate-700"}`}>
              <div className="flex items-center justify-between mb-2">{icon(t.category)}{t.badge && <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-sky-300">{t.badge}</span>}</div>
              <h2 className="font-bold text-white text-sm mb-1">{t.shortTitle}</h2>
              <p className="text-xs text-slate-400 line-clamp-2">{t.description}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section ref={workspaceBoxRef} className={`scroll-mt-20 ${["business-docs", "digital-signature", "smart-backup", "message-studio", "hebrew-ai-studio"].includes(tool.slug) ? "lg:col-span-12" : "lg:col-span-8"} rounded-3xl bg-slate-900/70 border border-slate-800 p-5 sm:p-8 shadow-2xl`}>
            <div className="flex items-start justify-between gap-4 mb-6">
              <div><span className="text-xs font-semibold text-sky-400">{tool.categoryLabel}</span><h2 className="text-xl sm:text-2xl font-bold text-white mt-1">{tool.title}</h2></div>
              {files.length > 0 && <button onClick={() => { setFiles([]); resetOut(); }} className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300"><RefreshCw className="w-3.5 h-3.5" /> איפוס</button>}
            </div>

            {!quota.allowed ? (
              <div className="rounded-2xl bg-amber-500/10 border border-amber-500/35 p-6 text-center space-y-4">
                <Lock className="w-10 h-10 text-amber-400 mx-auto" />
                <h3 className="text-lg font-extrabold text-white">הגעת למכסה החינמית היומית ({quota.limit} שימושים)</h3>
                <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto">{quota.reason}</p>
                <div className="flex flex-wrap justify-center gap-3">
                  <Link href="/pricing" className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs sm:text-sm">צפייה במסלולי שדרוג ורכישה פרטנית</Link>
                  <Link href="/dashboard" className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs sm:text-sm">הזנת קוד גישה / Pro באזור האישי</Link>
                </div>
              </div>
            ) : tool.slug === "digital-signature" ? (
              <DigitalSignatureVaultStudio />
            ) : tool.slug === "business-docs" ? (
              <BusinessDocumentStudio />
            ) : tool.slug === "hebrew-ai-studio" ? (
              <HebrewAiEditorStudio />
            ) : tool.slug === "message-studio" ? (
              <SmartMessageStudio mode="public" />
            ) : tool.slug === "smart-backup" ? (
              <SmartBackupStudio mode="public" />
            ) : tool.isExternalPlatform ? (
              <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-8 text-center">
                <Sparkles className="w-10 h-10 text-amber-400 mx-auto mb-3" />
                <h3 className="text-xl font-bold text-white mb-2">{tool.shortTitle}</h3>
                <p className="text-sm text-slate-300 max-w-xl mx-auto mb-6">{tool.longDescription}</p>
                {tool.externalUrl && !tool.externalUrl.includes("tanami360.com#") ? <a href={tool.externalUrl} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold"><span>כניסה לפלטפורמה החיה</span><ExternalLink className="w-4 h-4" /></a> : <button type="button" onClick={() => { window.dispatchEvent(new CustomEvent("tanami:select-platform", { detail: tool.shortTitle })); document.getElementById("studio-brief-form")?.scrollIntoView({ behavior: "smooth" }); }} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold"><span>הזמן אפיון והדגמה לפלטפורמה</span></button>}
              </div>
            ) : (
              <>
                <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFiles(e.dataTransfer.files); }} onClick={() => inputRef.current?.click()} className="cursor-pointer border-2 border-dashed border-slate-700 hover:border-sky-500 bg-slate-950/60 rounded-2xl p-8 text-center mb-6">
                  <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
                  <UploadCloud className="w-10 h-10 text-sky-400 mx-auto mb-2" />
                  <p className="text-base font-semibold text-white">לחץ לבחירת קבצים או גרור לכאן</p>
                  <p className="text-xs text-slate-400 mt-1">זיהוי אוטומטי: PDF, תמונות, או וידאו/אודיו • עיבוד מקומי 100%</p>
                </div>

                {files.length > 0 && (
                  <div className="mb-6 bg-slate-950/70 rounded-xl p-3.5 border border-slate-800 text-xs space-y-1">
                    {files.map((f, i) => <div key={i} className="flex justify-between text-slate-300"><span className="truncate max-w-[75%]">{f.name}</span><span>{formatBytes(f.size)}</span></div>)}
                  </div>
                )}

                <ToolControlsPanel slug={tool.slug} pdfMode={pdfMode} setPdfMode={setPdfMode} fromPage={fromPage} setFromPage={setFromPage} toPage={toPage} setToPage={setToPage} imgFormat={imgFormat} setImgFormat={setImgFormat} imgQuality={imgQuality} setImgQuality={setImgQuality} mediaMode={mediaMode} setMediaMode={setMediaMode} targetMb={targetMb} setTargetMb={setTargetMb} pdfRotate={pdfRotate} setPdfRotate={setPdfRotate} pdfWatermark={pdfWatermark} setPdfWatermark={setPdfWatermark} pdfPageNumbers={pdfPageNumbers} setPdfPageNumbers={setPdfPageNumbers} pdfReverse={pdfReverse} setPdfReverse={setPdfReverse} imgMaxWidth={imgMaxWidth} setImgMaxWidth={setImgMaxWidth} imgFilter={imgFilter} setImgFilter={setImgFilter} mediaScale={mediaScale} setMediaScale={setMediaScale} trimStart={trimStart} setTrimStart={setTrimStart} trimEnd={trimEnd} setTrimEnd={setTrimEnd} />

                <div className="flex flex-wrap items-center gap-3">
                  <button type="button" disabled={busy || !files.length} onClick={run} className="flex-1 py-3.5 px-6 rounded-2xl bg-gradient-to-l from-sky-500 to-indigo-600 disabled:opacity-40 text-white font-bold text-base shadow-lg">
                    {busy ? `מעבד בדפדפן... ${pct}%` : "הפעל עיבוד מיידי בדפדפן"}
                  </button>
                  {busy && (
                    <button type="button" onClick={cancelProcessing} className="py-3.5 px-5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm inline-flex items-center gap-1.5">
                      <XCircle className="w-4 h-4" /> ביטול פעולה
                    </button>
                  )}
                </div>

                {busy && (
                  <div className="mt-4 space-y-1.5">
                    <div className="flex justify-between text-xs text-sky-300 font-bold">
                      <span>מתבצע עיבוד מקומי מאובטח בדפדפן...</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full bg-gradient-to-l from-sky-400 to-emerald-400 transition-all duration-300" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )}

                {successBanner && (
                  <div className="mt-4 p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs sm:text-sm font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{successBanner}</span>
                  </div>
                )}

                {err && <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">{err}</div>}
                {tool.slug === "pdf-studio" && <PdfEnterpriseWorkbench />}
                {tool.slug === "media-compressor" && <MediaEnterpriseWorkbench />}
                {done && <ToolOutputPanel tool={tool} pdfOut={pdfOut} imgResults={imgResults} originalFiles={files} zipUrl={zipUrl} mediaOut={mediaOut} onSelectNextTool={(s) => { const n = TANAMI_TOOLS.find((x) => x.slug === s); if (n) { setTool(n); resetOut(); } }} />}
              </>
            )}
          </section>
          <div className={["business-docs", "digital-signature", "smart-backup", "message-studio", "hebrew-ai-studio"].includes(tool.slug) ? "lg:col-span-12" : "lg:col-span-4"}><StudioPromoSidebar tool={tool} /></div>
        </div>
      </main>
      <BrandAuthoritySection />
      <LiveBrandFeedAndCommunity placement="home-feed" />
      <SocialProofHub />
      <StudioLegalFooter />
      <MobileBottomDock activeCat={cat} onSelectCat={setCat} />
    </div>
  );
}