"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "@/components/smartform/lang-bridge";
import { loadJob, saveJob } from "@/lib/smartform/jobStore";
import { exportJobPdf, downloadBlob } from "@/lib/smartform/exportPdf";
import { SignaturePad } from "@/components/smartform/SignaturePad";
import {
  FIELD_PRESETS,
  CATEGORY_LABELS,
  listSnippets,
  upsertSnippet,
  touchSnippet,
  deleteSnippet,
  guessCategory,
  getDefaultValueForPreset,
  type FieldPreset,
  type TextSnippet,
  type SnippetCategory,
} from "@/lib/smartform/snippetStore";
import type { BBox, DocumentJob, ExtractedField } from "@/types/document";

function uid() {
  return `a_${Math.random().toString(36).slice(2, 10)}`;
}

type Tool = "text" | "checkbox" | "signature" | "image" | "note" | "date" | "select";

export default function FillClient() {
  const { id } = useParams<{ id: string }>();
  const { locale } = useLanguage();
  const [job, setJob] = useState<DocumentJob | null>(null);
  const [missing, setMissing] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const editRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const [draftText, setDraftText] = useState("");
  const [exporting, setExporting] = useState(false);
  const [downloadName, setDownloadName] = useState("");
  const [tool, setTool] = useState<Tool>("select");
  const imgRef = useRef<HTMLImageElement>(null);
  const [imgSize, setImgSize] = useState({ w: 1, h: 1 });
  const [drawing, setDrawing] = useState(false);
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const [draftRect, setDraftRect] = useState<BBox | null>(null);
  const [sigOpen, setSigOpen] = useState(false);
  const [pendingSigBox, setPendingSigBox] = useState<BBox | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [lastBlob, setLastBlob] = useState<Blob | null>(null);
  const [lastName, setLastName] = useState("document-filled.pdf");
  const [lastUrl, setLastUrl] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [pendingImageBox, setPendingImageBox] = useState<BBox | null>(null);
  const [activePreset, setActivePreset] = useState<FieldPreset | null>(null);
  const [snippets, setSnippets] = useState<TextSnippet[]>([]);
  const [snippetFilter, setSnippetFilter] = useState<SnippetCategory | "all">("all");
  const [showLibrary, setShowLibrary] = useState(false);
  const [newSnipCat, setNewSnipCat] = useState<SnippetCategory>("name");
  const [newSnipLabel, setNewSnipLabel] = useState("");
  const [newSnipValue, setNewSnipValue] = useState("");
  const [cycleIdx, setCycleIdx] = useState(0);
  const [demoOpen, setDemoOpen] = useState(false);
  const [demo, setDemo] = useState({
    titleHe: "הדגמה: איך ממלאים מסמך שנסרק",
    titleEn: "Demo: how to fill a scanned document",
    youtubeUrl: "https://www.youtube.com/watch?v=M7lc1UVf-VE",
  });

  const refreshSnippets = () => setSnippets(listSnippets());

  useEffect(() => {
    fetch("/api/v1/site-settings?key=fill_demo")
      .then((r) => r.json())
      .then((d) => {
        if (d?.value?.youtubeUrl) setDemo(d.value);
      })
      .catch(() => {});
  }, []);

  // Client sessionStorage hydration — deferred setState
  useEffect(() => {
    const j = loadJob(id);
    const timer = window.setTimeout(() => {
      if (!j) {
        setMissing(true);
        setJob(null);
      } else {
        const cleaned = {
          ...j,
          status: "filling" as const,
          fields: (j.fields || []).filter((f) => f.manual),
        };
        setMissing(false);
        setJob(cleaned);
        const base = (cleaned.fileName || "document").replace(/\.[^.]+$/, "");
        const safe = base.replace(/[^\w\u0590-\u05FF\s-]/g, "").trim() || "document";
        setDownloadName(safe + "-filled");
        saveJob(cleaned);
      }
      refreshSnippets();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [id]);

  const persist = useCallback((next: DocumentJob) => {
    setJob(next);
    saveJob(next);
  }, []);

  const page = job?.pages[pageIndex];
  const pageFields = (job?.fields || []).filter((f) => f.pageIndex === pageIndex);
  const selected = job?.fields.find((f) => f.id === selectedId);

  const onImgLoad = () => {
    if (imgRef.current) {
      setImgSize({ w: imgRef.current.naturalWidth, h: imgRef.current.naturalHeight });
    }
  };

  const clientToNatural = (clientX: number, clientY: number) => {
    const el = imgRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * el.naturalWidth;
    const y = ((clientY - rect.top) / rect.height) * el.naturalHeight;
    return {
      x: Math.max(0, Math.min(el.naturalWidth, x)),
      y: Math.max(0, Math.min(el.naturalHeight, y)),
    };
  };

  const openEdit = () => {
    window.setTimeout(() => {
      editRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      textRef.current?.focus();
    }, 60);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (tool === "select" || !job) return;
    e.preventDefault();
    const pt = clientToNatural(e.clientX, e.clientY);
    if (!pt) return;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    dragStart.current = pt;
    setDrawing(true);
    setDraftRect({ x0: pt.x, y0: pt.y, x1: pt.x, y1: pt.y });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!drawing || !dragStart.current) return;
    const pt = clientToNatural(e.clientX, e.clientY);
    if (!pt) return;
    setDraftRect({
      x0: dragStart.current.x,
      y0: dragStart.current.y,
      x1: pt.x,
      y1: pt.y,
    });
  };

  const makeBox = (start: { x: number; y: number }, pt: { x: number; y: number }, kind: Tool): BBox => {
    let x0 = Math.min(start.x, pt.x);
    let y0 = Math.min(start.y, pt.y);
    let x1 = Math.max(start.x, pt.x);
    let y1 = Math.max(start.y, pt.y);

    if (kind === "checkbox") {
      if (x1 - x0 < 12 && y1 - y0 < 12) {
        const s = Math.max(18, imgSize.h * 0.018);
        x0 = pt.x - s / 2;
        y0 = pt.y - s / 2;
        x1 = pt.x + s / 2;
        y1 = pt.y + s / 2;
      }
    } else if (kind === "signature" || kind === "image") {
      if (x1 - x0 < 40 || y1 - y0 < 20) {
        const bw = Math.max(140, imgSize.w * 0.25);
        const bh = Math.max(48, imgSize.h * 0.06);
        x0 = pt.x - bw / 2;
        y0 = pt.y - bh / 2;
        x1 = pt.x + bw / 2;
        y1 = pt.y + bh / 2;
      }
    } else {
      if (x1 - x0 < 8 && y1 - y0 < 8) throw new Error("NEED_DRAG");
      if (y1 - y0 < 14) {
        const mid = (y0 + y1) / 2;
        y0 = mid - 9;
        y1 = mid + 9;
      }
      if (x1 - x0 < 40) x1 = x0 + 40;
    }

    return {
      x0: Math.max(0, x0),
      y0: Math.max(0, y0),
      x1: Math.min(imgSize.w, x1),
      y1: Math.min(imgSize.h, y1),
    };
  };

  const finishDraw = (e: React.PointerEvent) => {
    if (!drawing || !dragStart.current || !job) {
      setDrawing(false);
      dragStart.current = null;
      setDraftRect(null);
      return;
    }
    const pt = clientToNatural(e.clientX, e.clientY);
    const start = dragStart.current;
    setDrawing(false);
    dragStart.current = null;
    setDraftRect(null);
    if (!pt) return;

    let valueBBox: BBox;
    try {
      valueBBox = makeBox(start, pt, tool);
    } catch {
      alert(
        locale === "he"
          ? "גררו כדי לקבוע את גודל השדה לפי המקום בטופס."
          : "Drag to set the field size."
      );
      return;
    }

    const n = job.fields.filter((f) => f.manual).length + 1;
    const preset = activePreset;

    if (tool === "signature" || preset?.tool === "signature") {
      setPendingSigBox(valueBBox);
      setSigOpen(true);
      return;
    }

    if (tool === "image") {
      setPendingImageBox(valueBBox);
      imageInputRef.current?.click();
      return;
    }

    if (tool === "checkbox" || preset?.tool === "checkbox") {
      const label = preset
        ? locale === "he"
          ? preset.labelHe
          : preset.labelEn
        : locale === "he"
          ? `סימון ${n}`
          : `Check ${n}`;
      const field: ExtractedField = {
        id: uid(),
        name: preset?.id || `check_${n}`,
        labelHe: label,
        labelEn: label,
        type: "checkbox",
        required: false,
        confidence: 1,
        pageIndex,
        aiSuitable: false,
        manual: true,
        checked: true,
        valueBBox,
      };
      persist({ ...job, fields: [...job.fields, field] });
      setSelectedId(field.id);
      setActivePreset(null);
      return;
    }

    if (tool === "date" || preset?.tool === "date") {
      const today = new Date().toLocaleDateString(locale === "he" ? "he-IL" : "en-GB");
      const saved = preset ? getDefaultValueForPreset(preset.id) : undefined;
      const label = preset
        ? locale === "he"
          ? preset.labelHe
          : preset.labelEn
        : locale === "he"
          ? "תאריך"
          : "Date";
      const field: ExtractedField = {
        id: uid(),
        name: preset?.id || `date_${n}`,
        labelHe: label,
        labelEn: label,
        type: "date",
        required: false,
        confidence: 1,
        pageIndex,
        aiSuitable: false,
        manual: true,
        value: saved || today,
        valueBBox,
      };
      persist({ ...job, fields: [...job.fields, field] });
      setSelectedId(field.id);
      setDraftText(field.value || "");
      setActivePreset(null);
      setTool("select");
      openEdit();
      return;
    }

    const isNote = tool === "note";
    const label = preset
      ? locale === "he"
        ? preset.labelHe
        : preset.labelEn
      : isNote
        ? locale === "he"
          ? `הערה ${n}`
          : `Note ${n}`
        : locale === "he"
          ? `שדה ${n}`
          : `Field ${n}`;

    const savedVal = preset ? getDefaultValueForPreset(preset.id) : undefined;

    const field: ExtractedField = {
      id: uid(),
      name: preset?.id || (isNote ? `note_${n}` : `text_${n}`),
      labelHe: label,
      labelEn: label,
      type: isNote ? "note" : "free_text",
      required: false,
      confidence: 1,
      pageIndex,
      aiSuitable: true,
      manual: true,
      value: savedVal || "",
      valueBBox,
      noteStyle: isNote ? "sticky" : undefined,
    };
    persist({ ...job, fields: [...job.fields, field] });
    setSelectedId(field.id);
    setDraftText(field.value || "");
    setActivePreset(null);
    setTool("select");
    openEdit();
  };

  const onSignatureSave = (dataUrl: string) => {
    if (!job || !pendingSigBox) return;
    const n = job.fields.filter((f) => f.manual).length + 1;
    const label = activePreset
      ? locale === "he"
        ? activePreset.labelHe
        : activePreset.labelEn
      : locale === "he"
        ? `חתימה ${n}`
        : `Signature ${n}`;
    const field: ExtractedField = {
      id: uid(),
      name: activePreset?.id || `sig_${n}`,
      labelHe: label,
      labelEn: label,
      type: "signature",
      required: false,
      confidence: 1,
      pageIndex,
      aiSuitable: false,
      manual: true,
      imageDataUrl: dataUrl,
      valueBBox: pendingSigBox,
    };
    persist({ ...job, fields: [...job.fields, field] });
    setSelectedId(field.id);
    setPendingSigBox(null);
    setActivePreset(null);
    setTool("select");
  };

  const onImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !job || !pendingImageBox) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const n = job.fields.filter((f) => f.manual).length + 1;
      const field: ExtractedField = {
        id: uid(),
        name: `img_${n}`,
        labelHe: locale === "he" ? `תמונה ${n}` : `Image ${n}`,
        labelEn: `Image ${n}`,
        type: "image",
        required: false,
        confidence: 1,
        pageIndex,
        aiSuitable: false,
        manual: true,
        imageDataUrl: dataUrl,
        valueBBox: pendingImageBox,
      };
      persist({ ...job, fields: [...job.fields, field] });
      setSelectedId(field.id);
      setPendingImageBox(null);
      setTool("select");
    };
    reader.readAsDataURL(file);
  };

  const saveSelectedValue = (alsoToLibrary = false) => {
    if (!job || !selectedId) return;
    const fields = job.fields.map((f) =>
      f.id === selectedId ? { ...f, value: draftText } : f
    );
    persist({ ...job, fields });
    if (alsoToLibrary && draftText.trim()) {
      const f = fields.find((x) => x.id === selectedId)!;
      try {
        upsertSnippet({
          category: guessCategory(f.labelHe),
          label: f.labelHe,
          value: draftText.trim(),
        });
        refreshSnippets();
      } catch {
        /* empty */
      }
    }
  };

  const createSnippet = () => {
    if (!newSnipValue.trim()) return;
    try {
      upsertSnippet({
        category: newSnipCat,
        label: newSnipLabel.trim() || newSnipValue.slice(0, 30),
        value: newSnipValue.trim(),
      });
      setNewSnipLabel("");
      setNewSnipValue("");
      refreshSnippets();
    } catch { /* empty */ }
  };

  const cycleSnippet = () => {
    if (!selected || !job) return;
    const cat = guessCategory(selected.labelHe);
    const matches = snippets.filter((s) => s.category === cat);
    if (matches.length === 0) return;
    const next = (cycleIdx + 1) % matches.length;
    setCycleIdx(next);
    applySnippet(matches[next]);
  };

  const applySnippet = (sn: TextSnippet) => {
    setDraftText(sn.value);
    touchSnippet(sn.id);
    refreshSnippets();
    if (job && selectedId) {
      persist({
        ...job,
        fields: job.fields.map((f) =>
          f.id === selectedId ? { ...f, value: sn.value } : f
        ),
      });
    }
  };

  const toggleCheck = (fieldId: string) => {
    if (!job) return;
    persist({
      ...job,
      fields: job.fields.map((f) =>
        f.id === fieldId && f.type === "checkbox" ? { ...f, checked: !f.checked } : f
      ),
    });
  };

  const deleteSelected = () => {
    if (!job || !selectedId) return;
    persist({ ...job, fields: job.fields.filter((f) => f.id !== selectedId) });
    setSelectedId(null);
    setDraftText("");
  };

  const selectField = (f: ExtractedField) => {
    setSelectedId(f.id);
    setDraftText(f.value || "");
    setTool("select");
    openEdit();
  };

  const pickPreset = (p: FieldPreset) => {
    setActivePreset(p);
    if (p.tool === "text") setTool("text");
    else if (p.tool === "checkbox") setTool("checkbox");
    else if (p.tool === "signature") setTool("signature");
    else if (p.tool === "date") setTool("date");
  };

  const goExport = async () => {
    if (!job) return;
    setExporting(true);
    try {
      let j = job;
      if (
        selectedId &&
        selected &&
        selected.type !== "checkbox" &&
        selected.type !== "signature" &&
        selected.type !== "image"
      ) {
        j = {
          ...job,
          fields: job.fields.map((f) =>
            f.id === selectedId ? { ...f, value: draftText } : f
          ),
        };
        // Auto-save all text values to library on successful export
        for (const f of j.fields) {
          if (f.value?.trim() && f.type !== "checkbox" && f.type !== "signature" && f.type !== "image") {
            try {
              upsertSnippet({
                category: guessCategory(f.labelHe),
                label: f.labelHe,
                value: f.value.trim(),
              });
            } catch {
              /* skip */
            }
          }
        }
        refreshSnippets();
        persist(j);
      }
      const blob = await exportJobPdf(j, locale);
      const raw = (downloadName || "document").replace(/\.pdf$/i, "").trim() || "document";
      const safe = raw.replace(/[^\w\u0590-\u05FF\s-]/g, "").replace(/\s+/g, "-") || "document";
      const name = safe + ".pdf";
      setLastBlob(blob);
      setLastName(name);
      if (lastUrl) URL.revokeObjectURL(lastUrl);
      setLastUrl(URL.createObjectURL(blob));
      downloadBlob(blob, name);
      persist({ ...j, status: "completed" });
      setShareOpen(true);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      alert(msg.replace(/^NO_IMAGE:/, ""));
    } finally {
      setExporting(false);
    }
  };

  const sharePdf = async () => {
    if (!lastBlob) return;
    const file = new File([lastBlob], lastName, { type: "application/pdf" });
    try {
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: lastName,
          text: locale === "he" ? "מסמך ממולא" : "Filled document",
        });
        return;
      }
    } catch {
      /* cancel */
    }
    downloadBlob(lastBlob, lastName);
  };

  if (missing) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <p>{locale === "he" ? "העבודה לא נמצאה." : "Job not found."}</p>
        <Link href="/smartform" className="mt-4 inline-block text-blue-600 underline">
          {locale === "he" ? "העלאה" : "Upload"}
        </Link>
      </div>
    );
  }

  if (!job) return <div className="p-12 text-center text-slate-500">...</div>;

  if (!page?.imageDataUrl) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p>{locale === "he" ? "העלו JPG או PNG." : "Upload JPG or PNG."}</p>
        <Link href="/smartform" className="mt-4 inline-block text-blue-600 underline">
          {locale === "he" ? "העלאה" : "Upload"}
        </Link>
      </div>
    );
  }

  const filledCount = job.fields.filter((f) => {
    if (f.type === "checkbox") return !!f.checked;
    if (f.type === "signature" || f.type === "image") return !!f.imageDataUrl;
    return !!(f.value || "").trim();
  }).length;

  const tools: { id: Tool; he: string; en: string }[] = [
    { id: "text", he: "✎ טקסט", en: "✎ Text" },
    { id: "checkbox", he: "☑ סימון", en: "☑ Check" },
    { id: "signature", he: "✍ חתימה", en: "✍ Sign" },
    { id: "image", he: "🖼 תמונה", en: "🖼 Image" },
    { id: "note", he: "📝 הערה", en: "📝 Note" },
    { id: "date", he: "📅 תאריך", en: "📅 Date" },
    { id: "select", he: "↖ בחירה", en: "↖ Select" },
  ];

  const filteredSnippets =
    snippetFilter === "all"
      ? snippets
      : snippets.filter((s) => s.category === snippetFilter);

  return (
    <div className="mx-auto max-w-7xl overflow-x-hidden px-3 py-6 pb-28 sm:px-6 lg:pb-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">
            {locale === "he" ? "מילוי על המסמך המקורי" : "Fill on the original document"}
          </h1>
          <p className="text-sm text-slate-500">{job.fileName}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setDemoOpen(true)}
            className="rounded-lg border border-slate-700/90 bg-slate-900/90 px-3 py-2 text-sm font-semibold"
          >
            {locale === "he" ? "▶ הדגמה" : "▶ Demo"}
          </button>
          <button
            type="button"
            onClick={() => {
              refreshSnippets();
              setShowLibrary(true);
            }}
            className="rounded-lg border border-slate-700/90 bg-slate-900/90 px-3 py-2 text-sm font-semibold"
          >
            {locale === "he" ? "📚 ספריית טקסטים" : "📚 Text library"}
          </button>
          <input
            type="text"
            value={downloadName}
            onChange={(e) => setDownloadName(e.target.value)}
            placeholder={locale === "he" ? "שם הקובץ" : "File name"}
            className="w-36 rounded-lg border border-slate-700/90 px-2 py-1.5 text-sm"
            dir="auto"
          />
          <button
            type="button"
            onClick={goExport}
            disabled={exporting || filledCount === 0}
            className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {exporting
              ? "..."
              : locale === "he"
                ? `הורד PDF (${filledCount})`
                : `Download PDF (${filledCount})`}
          </button>
          {lastBlob && (
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="rounded-lg border px-3 py-2 text-sm font-semibold"
            >
              {locale === "he" ? "שיתוף" : "Share"}
            </button>
          )}
        </div>
      </div>

      {/* Smart presets */}
      <div className="mb-3">
        <p className="mb-1.5 text-xs font-medium text-slate-500">
          {locale === "he"
            ? "שדות נפוצים — בחרו ואז תחמו את גודל השדה על גבי המסמך שנסרק"
            : "Common fields — select, then mark the field size on the scanned document"}
        </p>
        <div className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible">
          {FIELD_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => pickPreset(p)}
              className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                activePreset?.id === p.id
                  ? "bg-blue-600 text-white"
                  : "bg-slate-800/80 text-slate-200 hover:bg-slate-200"
              }`}
            >
              {locale === "he" ? p.labelHe : p.labelEn}
            </button>
          ))}
        </div>
        {activePreset && (
          <p className="mt-2 text-xs text-blue-700">
            {locale === "he"
              ? `נבחר: ${activePreset.labelHe} — תחמו את גודל השדה על המסמך`
              : `Selected: ${activePreset.labelEn} — mark the field size on the document`}
          </p>
        )}
      </div>

      {/* Tools — inline on desktop, fixed bar on phone */}
      <div className="mb-3 flex gap-2 overflow-x-auto max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-40 max-lg:mb-0 max-lg:border-t max-lg:bg-slate-900/90 max-lg:px-2 max-lg:py-2 max-lg:shadow-[0_-4px_16px_rgba(0,0,0,0.06)] lg:flex-wrap lg:overflow-visible">
        {tools.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTool(t.id);
              if (t.id !== "text" && t.id !== "checkbox" && t.id !== "signature" && t.id !== "date") {
                setActivePreset(null);
              }
            }}
            className={`shrink-0 rounded-lg px-3 py-2 text-sm font-semibold ${
              tool === t.id ? "bg-blue-600 text-white" : "border border-slate-700/90 bg-slate-900/90"
            }`}
          >
            {locale === "he" ? t.he : t.en}
          </button>
        ))}
      </div>

      <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={onImageFile} />

      <div className="mb-2 flex flex-wrap items-center gap-2 overflow-x-auto">
        <button type="button" onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border text-xl font-bold" aria-label="Zoom out">−</button>
        <span className="min-w-[4.5rem] shrink-0 text-center text-sm font-semibold">{Math.round(zoom * 100)}%</span>
        <button type="button" onClick={() => setZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)))} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border text-xl font-bold" aria-label="Zoom in">+</button>
        <button type="button" onClick={() => setZoom(1)} className="shrink-0 rounded-lg border px-3 py-2 text-xs font-semibold">{locale === "he" ? "איפוס" : "Reset"}</button>
        <span className="hidden shrink-0 text-xs text-slate-500 lg:inline">{locale === "he" ? "הזום רק למסמך" : "Zoom is document only"}</span>
        {job && job.pages.length > 1 && (
          <div className="ms-auto flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPageIndex((i) => Math.max(0, i - 1))}
              disabled={pageIndex <= 0}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border text-lg font-bold disabled:opacity-40"
              aria-label={locale === "he" ? "עמוד קודם" : "Previous page"}
            >
              {locale === "he" ? "→" : "←"}
            </button>
            <span className="min-w-[5rem] text-center text-sm font-semibold">
              {locale === "he" ? `עמוד ${pageIndex + 1} / ${job.pages.length}` : `Page ${pageIndex + 1} / ${job.pages.length}`}
            </span>
            <button
              type="button"
              onClick={() => setPageIndex((i) => Math.min(job.pages.length - 1, i + 1))}
              disabled={pageIndex >= job.pages.length - 1}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border text-lg font-bold disabled:opacity-40"
              aria-label={locale === "he" ? "עמוד הבא" : "Next page"}
            >
              {locale === "he" ? "←" : "→"}
            </button>
          </div>
        )}
      </div>

      <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <div className="h-[62vh] w-full max-w-full overflow-auto overscroll-contain rounded-2xl border border-sky-500/25 bg-slate-950/90 p-3 sm:p-4 shadow-2xl lg:h-auto lg:max-h-[82vh]">
            <div style={{ width: `${Math.round(zoom * 100)}%`, minWidth: "100%" }}>
          <div
            className={`relative ${tool === "select" ? "touch-pan-x touch-pan-y" : "touch-none"} ${
              tool === "select" ? "cursor-default" : "cursor-crosshair"
            }`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={finishDraw}
            onPointerCancel={() => {
              setDrawing(false);
              dragStart.current = null;
              setDraftRect(null);
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={imgRef}
              src={page.imageDataUrl}
              alt="Document"
              className="pointer-events-none w-full h-auto select-none"
              onLoad={onImgLoad}
              draggable={false}
            />
            {draftRect && (
              <div
                className="pointer-events-none absolute border-2 border-blue-600 bg-blue-500/20"
                style={{
                  left: `${(Math.min(draftRect.x0, draftRect.x1) / imgSize.w) * 100}%`,
                  top: `${(Math.min(draftRect.y0, draftRect.y1) / imgSize.h) * 100}%`,
                  width: `${(Math.abs(draftRect.x1 - draftRect.x0) / imgSize.w) * 100}%`,
                  height: `${(Math.abs(draftRect.y1 - draftRect.y0) / imgSize.h) * 100}%`,
                }}
              />
            )}
            {pageFields.map((f) => {
              const box = f.valueBBox;
              if (!box) return null;
              const active = f.id === selectedId;
              const isCheck = f.type === "checkbox";
              const isSig = f.type === "signature";
              const isImg = f.type === "image";
              const isNote = f.type === "note";
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    if (isCheck) toggleCheck(f.id);
                    selectField(f);
                  }}
                  className={`absolute overflow-hidden rounded border-2 ${
                    active ? "border-blue-600 ring-2 ring-blue-300" : isNote ? "border-amber-400" : "border-green-600"
                  } ${isNote ? "bg-amber-100/90" : "bg-slate-900/90"}`}
                  style={{
                    left: `${(Math.min(box.x0, box.x1) / imgSize.w) * 100}%`,
                    top: `${(Math.min(box.y0, box.y1) / imgSize.h) * 100}%`,
                    width: `${(Math.abs(box.x1 - box.x0) / imgSize.w) * 100}%`,
                    height: `${(Math.abs(box.y1 - box.y0) / imgSize.h) * 100}%`,
                  }}
                >
                  {isCheck && (
                    <span className="flex h-full items-center justify-center text-base font-bold text-green-700">
                      {f.checked ? "✓" : ""}
                    </span>
                  )}
                  {(isSig || isImg) && f.imageDataUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={f.imageDataUrl} alt="" className="h-full w-full object-contain" />
                  )}
                  {!isCheck && !isSig && !isImg && (
                    <span
                      className="flex h-full w-full items-center justify-center px-0.5 font-semibold text-white"
                      dir="auto"
                      style={{
                        fontSize: f.fontSize ? `${f.fontSize}px` : undefined,
                        wordBreak: f.fitText ? "break-all" : undefined,
                        whiteSpace: f.fitText ? "normal" : undefined,
                        textAlign: "center",
                      }}
                    >
                      {f.value || ""}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          </div>
        </div>
        </div>

        <div ref={editRef} className="min-w-0 space-y-4 scroll-mt-24">
          <div className="rounded-xl border border-slate-700/80 bg-slate-900/90 p-4 shadow-sm">
            <h2 className="font-semibold text-white">
              {locale === "he" ? "עריכת שדה" : "Edit field"}
            </h2>
            {selected ? (
              <div className="mt-3 space-y-3">
                <label className="block text-sm">
                  <span className="text-slate-300">
                    {locale === "he" ? "שם השדה (מזהה)" : "Field name"}
                  </span>
                  <input
                    className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                    value={selected.labelHe}
                    onChange={(e) =>
                      persist({
                        ...job,
                        fields: job.fields.map((f) =>
                          f.id === selected.id
                            ? { ...f, labelHe: e.target.value, labelEn: e.target.value }
                            : f
                        ),
                      })
                    }
                    placeholder={locale === "he" ? "לדוגמה: שם פרטי" : "e.g. First name"}
                  />
                </label>

                {selected.type === "checkbox" ? (
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      className="h-5 w-5"
                      checked={!!selected.checked}
                      onChange={() => toggleCheck(selected.id)}
                    />
                    {locale === "he" ? "מסומן" : "Checked"}
                  </label>
                ) : selected.type === "signature" ? (
                  <button
                    type="button"
                    className="rounded-lg bg-blue-600 px-3 py-2 text-sm text-white"
                    onClick={() => {
                      setPendingSigBox(selected.valueBBox || null);
                      setSigOpen(true);
                    }}
                  >
                    {locale === "he" ? "ציירו חתימה מחדש" : "Redraw signature"}
                  </button>
                ) : selected.type === "image" ? (
                  <button
                    type="button"
                    className="rounded-lg border px-3 py-2 text-sm"
                    onClick={() => {
                      setPendingImageBox(selected.valueBBox || null);
                      imageInputRef.current?.click();
                    }}
                  >
                    {locale === "he" ? "החלף תמונה" : "Replace image"}
                  </button>
                ) : (
                  <>
                    <label className="block text-sm">
                      <span className="text-slate-300">{locale === "he" ? "טקסט" : "Text"}</span>
                      <textarea
                        ref={textRef}
                        className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                        rows={3}
                        dir="auto"
                        value={draftText}
                        onChange={(e) => setDraftText(e.target.value)}
                      />
                    </label>

                    {/* Fit warning */}
                    {draftText.length > 5 && (
                      <div className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-xs">
                        <p className="font-medium text-amber-800">
                          {locale === "he" ? "הטקסט עלול להיות ארוך מדי לשדה" : "Text may be too long for field"}
                        </p>
                        <p className="mt-1 text-amber-700">
                          {locale === "he"
                            ? "אם הטקסט לא נכנס בשדה שתחרת, תחם מחדש שדה גדול יותר על המסמך."
                            : "If text does not fit, re-draw a larger field on the document."}
                        </p>
                      </div>
                    )}

                    {/* Smart reuse */}
                    <div className="rounded-lg border border-slate-800/90 bg-slate-950/80 p-2">
                      <p className="mb-1 text-xs font-medium text-slate-300">
                        {locale === "he" ? "הדבקה מטקסטים שמורים" : "Paste from saved texts"}
                      </p>
                      <div className="max-h-28 space-y-1 overflow-auto">
                        {snippets
                          .filter(
                            (s) =>
                              guessCategory(selected.labelHe) === s.category ||
                              s.label.includes(selected.labelHe) ||
                              selected.labelHe.includes(s.label)
                          )
                          .slice(0, 8)
                          .map((s) => (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => applySnippet(s)}
                              className="block w-full truncate rounded px-2 py-1 text-start text-xs hover:bg-slate-900/90"
                              dir="auto"
                            >
                              <span className="font-medium text-slate-500">{s.label}: </span>
                              {s.value}
                            </button>
                          ))}
                        {snippets.length === 0 && (
                          <p className="text-xs text-slate-400">
                            {locale === "he"
                              ? "עדיין אין טקסטים שמורים — יישמרו אוטומטית אחרי מילוי."
                              : "No saved texts yet — saved after you fill."}
                          </p>
                        )}
                      </div>
                      <div className="mt-1 flex items-center justify-between">
                        <button
                          type="button"
                          className="text-xs text-blue-600 underline"
                          onClick={() => {
                            refreshSnippets();
                            setShowLibrary(true);
                          }}
                        >
                          {locale === "he" ? "כל הספרייה..." : "Full library..."}
                        </button>
                        {snippets.filter((s) => guessCategory(selected.labelHe) === s.category).length > 1 && (
                          <button
                            type="button"
                            onClick={cycleSnippet}
                            className="rounded border px-2 py-0.5 text-xs"
                          >
                            {locale === "he" ? "החלף ערך" : "Cycle"}
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                )}

                <div className="flex flex-wrap gap-2">
                  {selected.type !== "checkbox" &&
                    selected.type !== "signature" &&
                    selected.type !== "image" && (
                      <>
                        <button
                          type="button"
                          onClick={() => saveSelectedValue(false)}
                          className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white"
                        >
                          {locale === "he" ? "שמור בשדה" : "Save to field"}
                        </button>
                        <button
                          type="button"
                          onClick={() => saveSelectedValue(true)}
                          className="rounded-lg border border-blue-200 px-3 py-2 text-sm text-blue-700"
                        >
                          {locale === "he" ? "שמור גם לספרייה" : "Also save to library"}
                        </button>
                        {draftText.length > 5 && selected && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                if (!job || !selectedId) return;
                                const cur = selected.fontSize || 10;
                                persist({
                                  ...job,
                                  fields: job.fields.map((f) =>
                                    f.id === selectedId ? { ...f, fontSize: Math.max(6, cur - 1) } : f
                                  ),
                                });
                              }}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700/90 text-lg font-bold"
                            >
                              −
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (!job || !selectedId) return;
                                persist({
                                  ...job,
                                  fields: job.fields.map((f) =>
                                    f.id === selectedId ? { ...f, fitText: true, fontSize: 8 } : f
                                  ),
                                });
                              }}
                              className="rounded-lg border border-amber-500 px-2 py-1.5 text-xs font-semibold text-amber-600"
                            >
                              {locale === "he" ? "התאם" : "Fit"}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (!job || !selectedId) return;
                                const cur = selected.fontSize || 10;
                                persist({
                                  ...job,
                                  fields: job.fields.map((f) =>
                                    f.id === selectedId ? { ...f, fontSize: Math.min(16, cur + 1) } : f
                                  ),
                                });
                              }}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700/90 text-lg font-bold"
                            >
                              +
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  <button
                    type="button"
                    onClick={deleteSelected}
                    className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600"
                  >
                    {locale === "he" ? "מחק" : "Delete"}
                  </button>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-sm text-slate-500">
                {locale === "he"
                  ? "בחרו שדה נפוץ או כלי, וגררו על הטופס."
                  : "Pick a common field or tool, then drag on the form."}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-700/80 bg-slate-900/90 p-4 shadow-sm">
            <h2 className="font-semibold text-white">
              {locale === "he" ? `שדות במסמך (${pageFields.length})` : `Fields (${pageFields.length})`}
            </h2>
            <ul className="mt-2 max-h-48 space-y-1 overflow-auto text-sm">
              {pageFields.map((f) => (
                <li key={f.id}>
                  <button
                    type="button"
                    onClick={() => selectField(f)}
                    className={`w-full rounded-md px-2 py-1.5 text-start hover:bg-slate-950/80 ${
                      f.id === selectedId ? "bg-blue-50 font-medium" : ""
                    }`}
                  >
                    <span className="text-slate-100">{f.labelHe}</span>
                    {f.value && (
                      <span className="mt-0.5 block truncate text-xs text-green-700" dir="auto">
                        {f.value}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <SignaturePad
        open={sigOpen}
        onClose={() => {
          setSigOpen(false);
          setPendingSigBox(null);
        }}
        onSave={(dataUrl) => {
          if (selected?.type === "signature" && selectedId && job) {
            persist({
              ...job,
              fields: job.fields.map((f) =>
                f.id === selectedId ? { ...f, imageDataUrl: dataUrl } : f
              ),
            });
            setSigOpen(false);
            setPendingSigBox(null);
          } else {
            onSignatureSave(dataUrl);
          }
        }}
        locale={locale}
      />

      {/* Library modal */}
      {showLibrary && (
        <div className="fixed inset-0 z-[75] flex items-end justify-center bg-black/40 sm:items-center">
          <div className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-t-2xl bg-slate-900/90 p-4 shadow-xl sm:rounded-2xl sm:p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">
                {locale === "he" ? "ספריית טקסטים שמורים" : "Saved text library"}
              </h3>
              <button type="button" onClick={() => setShowLibrary(false)} className="text-sm text-slate-500">
                {locale === "he" ? "סגור" : "Close"}
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() => setSnippetFilter("all")}
                className={`rounded-full px-2 py-0.5 text-xs ${
                  snippetFilter === "all" ? "bg-blue-600 text-white" : "bg-slate-800/80"
                }`}
              >
                {locale === "he" ? "הכל" : "All"}
              </button>
              {(Object.keys(CATEGORY_LABELS) as SnippetCategory[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSnippetFilter(c)}
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    snippetFilter === c ? "bg-blue-600 text-white" : "bg-slate-800/80"
                  }`}
                >
                  {locale === "he" ? CATEGORY_LABELS[c].he : CATEGORY_LABELS[c].en}
                </button>
              ))}
            </div>
            <div className="mt-3 rounded-lg border border-slate-700/80 bg-slate-950/80 p-2">
              <p className="mb-1 text-xs font-medium text-slate-300">
                {locale === "he" ? "יצירה מראש" : "Create in advance"}
              </p>
              <div className="flex flex-wrap gap-1">
                <select
                  value={newSnipCat}
                  onChange={(e) => setNewSnipCat(e.target.value as SnippetCategory)}
                  className="rounded border px-2 py-1 text-xs"
                >
                  {(Object.keys(CATEGORY_LABELS) as SnippetCategory[]).map((c) => (
                    <option key={c} value={c}>
                      {locale === "he" ? CATEGORY_LABELS[c].he : CATEGORY_LABELS[c].en}
                    </option>
                  ))}
                </select>
                <input
                  value={newSnipLabel}
                  onChange={(e) => setNewSnipLabel(e.target.value)}
                  placeholder={locale === "he" ? "תווית" : "Label"}
                  className="w-20 rounded border px-2 py-1 text-xs"
                />
                <input
                  value={newSnipValue}
                  onChange={(e) => setNewSnipValue(e.target.value)}
                  placeholder={locale === "he" ? "ערך" : "Value"}
                  className="flex-1 rounded border px-2 py-1 text-xs"
                  dir="auto"
                />
                <button
                  type="button"
                  onClick={createSnippet}
                  className="rounded bg-blue-600 px-2 py-1 text-xs text-white"
                >
                  {locale === "he" ? "שמור" : "Save"}
                </button>
              </div>
            </div>
            <ul className="mt-3 flex-1 space-y-2 overflow-auto">
              {filteredSnippets.map((s) => (
                <li
                  key={s.id}
                  className="flex items-start justify-between gap-2 rounded-lg border border-slate-800/90 px-3 py-2"
                >
                  <button
                    type="button"
                    className="min-w-0 flex-1 text-start"
                    onClick={() => {
                      applySnippet(s);
                      setShowLibrary(false);
                    }}
                  >
                    <span className="text-xs font-medium text-slate-500">
                      {locale === "he" ? CATEGORY_LABELS[s.category].he : CATEGORY_LABELS[s.category].en}
                      {" · "}
                      {s.label}
                    </span>
                    <span className="mt-0.5 block truncate text-sm text-white" dir="auto">
                      {s.value}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="shrink-0 text-xs text-red-500"
                    onClick={() => {
                      deleteSnippet(s.id);
                      refreshSnippets();
                    }}
                  >
                    {locale === "he" ? "מחק" : "Del"}
                  </button>
                </li>
              ))}
              {filteredSnippets.length === 0 && (
                <li className="py-8 text-center text-sm text-slate-400">
                  {locale === "he" ? "אין פריטים בקטגוריה זו" : "No items in this category"}
                </li>
              )}
            </ul>
          </div>
        </div>
      )}

      {demoOpen && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/50 p-3 sm:items-center">
          <div className="w-full max-w-lg rounded-2xl bg-slate-900/90 p-3 shadow-xl">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-white">
                {locale === "he" ? demo.titleHe : demo.titleEn || demo.titleHe}
              </h3>
              <button type="button" onClick={() => setDemoOpen(false)} className="rounded px-2 py-1 text-sm text-slate-500">
                {locale === "he" ? "סגור" : "Close"}
              </button>
            </div>
            <div className="aspect-video overflow-hidden rounded-lg bg-black">
              <iframe
                title={demo.titleHe}
                src={`https://www.youtube.com/embed/${(demo.youtubeUrl.match(/(?:youtu\.be\/|v=|embed\/)([A-Za-z0-9_-]{11})/) || [])[1] || "M7lc1UVf-VE"}`}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}

      {shareOpen && lastBlob && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/40 sm:items-center">
          <div className="w-full max-w-md rounded-t-2xl bg-slate-900/90 p-6 shadow-xl sm:rounded-2xl">
            <h3 className="text-lg font-bold">
              {locale === "he" ? "המסמך מוכן" : "Document ready"}
            </h3>
            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={sharePdf}
                className="rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white"
              >
                {locale === "he" ? "שיתוף" : "Share"}
              </button>
              {lastUrl && (
                <a
                  href={lastUrl}
                  download={lastName}
                  className="rounded-lg border py-3 text-center text-sm font-semibold"
                >
                  {locale === "he" ? "הורד PDF" : "Download PDF"}
                </a>
              )}
              <button type="button" onClick={() => setShareOpen(false)} className="py-2 text-sm text-slate-500">
                {locale === "he" ? "סגור" : "Close"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
