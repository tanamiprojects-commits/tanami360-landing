"use client";

import { useCallback, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/smartform/lang-bridge";
import {
  IconUpload as Upload,
  IconFileText as FileText,
  IconAlert as AlertCircle,
  IconLoader as Loader2,
} from "@/components/smartform/Icons";
import { processUpload } from "@/lib/smartform/ocr";
import { guessDocumentType } from "@/lib/smartform/fieldExtractor";
import { saveJob } from "@/lib/smartform/jobStore";
import { createDemoPdfFile } from "@/lib/tanami/demo-pdf-generator";
import type { DocumentJob, ExtractedField } from "@/types/document";

type Status = "idle" | "working" | "error";

function newId() {
  return `job_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export default function UploadPage() {
  const { t, locale } = useLanguage();
  const router = useRouter();
  const [status, setStatus] = useState<Status>("idle");
  const [progressLabel, setProgressLabel] = useState("");
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    async (file: File) => {
      setError(null);
      const allowed = ["image/jpeg","image/png","image/jpg","image/webp","image/gif","image/bmp","image/tiff","application/pdf"];
      if (!allowed.includes(file.type) && !file.name.match(/\.(jpe?g|png|webp|gif|bmp|tiff?|pdf)$/i)) {
        setError(locale === "he" ? "פורמט לא נתמך" : "Unsupported format");
        setStatus("error");
        return;
      }
      if (file.size > 20 * 1024 * 1024) {
        setError(locale === "he" ? "הקובץ גדול מדי (מקס׳ 20MB)" : "File too large (max 20MB)");
        setStatus("error");
        return;
      }

      setFileName(file.name);
      setStatus("working");
      setProgress(0.02);
      setProgressLabel(locale === "he" ? "קורא קובץ..." : "Reading file...");

      try {
        const { pages, language } = await processUpload(file, (p) => {
          setProgress(Math.min(0.95, 0.05 + p.progress * 0.85));
          setProgressLabel(
            p.status === "recognizing text"
              ? locale === "he"
                ? "מזהה טקסט (OCR)..."
                : "Recognizing text (OCR)..."
              : p.status || (locale === "he" ? "מעבד..." : "Processing...")
          );
        });

        setProgressLabel(locale === "he" ? "מזהה שדות..." : "Detecting fields...");
        setProgress(0.96);

        const fields: ExtractedField[] = []; // user places fields manually — no random OCR boxes
        const allText = pages.map((p) => p.text).join("\n");
        const now = new Date().toISOString();
        const job: DocumentJob = {
          id: newId(),
          createdAt: now,
          updatedAt: now,
          status: "fields_ready",
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
          pages,
          fields,
          documentTypeGuess: guessDocumentType(allText),
          language,
          paid: false,
        };

        // Keep page images for fill-on-original (required for Hebrew visual fidelity)
        saveJob(job);
        setProgress(1);
        router.push(`/smartform/fill/${job.id}`);
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        let display = msg;
        if (msg === "STORAGE_FULL" || msg.indexOf("quota") >= 0) display = "Browser storage is full. Clear site data and try again.";
        else if (msg.startsWith("PDF_RENDER:")) display = msg.replace("PDF_RENDER:", "");
        else if (msg.startsWith("UNSUPPORTED:")) display = msg.replace("UNSUPPORTED:", "");
        setError(display);
        setStatus("error");
      }
    },
    [locale, router]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files?.[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-center text-3xl font-bold text-white">{t.upload.title}</h1>
      <p className="mt-3 text-center text-sm text-slate-500">{t.upload.privacyBefore}</p>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`mt-10 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-12 transition ${
          dragOver ? "border-blue-500 bg-blue-50" : "border-slate-300 bg-slate-900/90 hover:border-blue-400"
        }`}
      >
        {status === "idle" || status === "error" ? (
          <>
            <div className="rounded-full bg-blue-100 p-5 text-blue-600">
              <Upload className="h-10 w-10" aria-hidden />
            </div>
            <p className="mt-5 text-lg font-semibold text-slate-100">{t.upload.dropTitle}</p>
            <p className="mt-2 text-sm text-slate-500">{t.upload.dropHint}</p>
            <ul className="mt-4 space-y-1 text-center text-xs text-slate-400">
              <li>{t.upload.formats}</li>
              <li>{t.upload.maxSize}</li>
              <li>{t.upload.multiPage}</li>
              <li className="text-slate-500">
                {locale === "he"
                  ? "JPG/PNG או PDF — כולל סריקות. PDF מומר אוטומטית לתמונת עמוד למילוי מעל המקור."
                  : "JPG/PNG or PDF — including scans. PDFs are converted to page images for fill-on-original."}
              </li>
            </ul>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="mt-6 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              {t.upload.dropHint}
            </button>
            <input
              ref={inputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.gif,.bmp,.tif,.tiff,.pdf,image/*,application/pdf"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) processFile(f);
              }}
              aria-label={t.upload.dropHint}
            />
          </>
        ) : (
          <div className="flex w-full max-w-sm flex-col items-center gap-4" role="status" aria-live="polite">
            <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
            <p className="text-lg font-semibold text-slate-100">{progressLabel || t.upload.analyzing}</p>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-300"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
            <p className="text-sm text-slate-500">{Math.round(progress * 100)}%</p>
            {fileName && (
              <p className="flex items-center gap-2 text-sm text-slate-300">
                <FileText className="h-4 w-4" /> {fileName}
              </p>
            )}
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle className="h-5 w-5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <ol className="step-upload mt-10 grid gap-3 text-sm sm:grid-cols-3">
        <li className="rounded-xl border border-slate-700/80 bg-slate-900/90 p-4"><span className="font-bold text-blue-600">1.</span> {locale === "he" ? "\u05DE\u05E2\u05DC\u05D9\u05DD \u05DE\u05E1\u05DE\u05DA" : "Upload"}</li>
        <li className="rounded-xl border border-slate-700/80 bg-slate-900/90 p-4"><span className="font-bold text-blue-600">2.</span> {locale === "he" ? "\u05DE\u05DE\u05DC\u05D0\u05D9\u05DD \u05E2\u05DC \u05D4\u05DE\u05E7\u05D5\u05E8" : "Fill on original"}</li>
        <li className="rounded-xl border border-slate-700/80 bg-slate-900/90 p-4"><span className="font-bold text-blue-600">3.</span> {locale === "he" ? "\u05DE\u05D5\u05E8\u05D9\u05D3\u05D9\u05DD PDF" : "Download PDF"}</li>
      </ol>
    </div>
  );
}
