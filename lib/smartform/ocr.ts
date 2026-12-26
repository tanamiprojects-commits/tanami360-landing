"use client";

import type { DocumentPage, OcrWord } from "@/types/document";

export type OcrProgress = (p: { status: string; progress: number }) => void;

export async function runOcrOnImage(
  imageSource: string | File | Blob,
  onProgress?: OcrProgress
): Promise<{
  text: string;
  confidence: number;
  words: OcrWord[];
  width: number;
  height: number;
}> {
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("heb+eng", 1, {
    logger: (m) => {
      if (onProgress && m.status) {
        onProgress({
          status: m.status,
          progress: typeof m.progress === "number" ? m.progress : 0,
        });
      }
    },
  });

  try {
    const result = await worker.recognize(imageSource);
    const words: OcrWord[] = (((result.data as unknown as { words?: Array<{ text?: string; bbox: { x0: number; y0: number; x1: number; y1: number }; confidence: number }> }).words) || [])
      .filter((w) => w.text && (w.text || "").trim())
      .map((w) => ({
        text: (w.text || "").trim(),
        bbox: {
          x0: w.bbox.x0,
          y0: w.bbox.y0,
          x1: w.bbox.x1,
          y1: w.bbox.y1,
        },
        confidence: (w.confidence || 0) / 100,
      }));

    let width = 0;
    let height = 0;
    for (const w of words) {
      width = Math.max(width, w.bbox.x1);
      height = Math.max(height, w.bbox.y1);
    }
    const dims = await getImageSize(imageSource);
    if (dims) {
      width = dims.width;
      height = dims.height;
    }

    return {
      text: result.data.text || "",
      confidence: (result.data.confidence || 0) / 100,
      words,
      width,
      height,
    };
  } finally {
    await worker.terminate();
  }
}

async function getImageSize(
  source: string | File | Blob
): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve(null);
    if (typeof source === "string") {
      img.src = source;
    } else {
      img.src = URL.createObjectURL(source);
    }
  });
}

export async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/** Render PDF pages to JPEG data URLs (client-side, pdfjs from CDN worker). */
async function pdfToPageImages(
  file: File,
  onProgress?: OcrProgress,
  maxPages = 20
): Promise<{ dataUrl: string; width: number; height: number }[]> {
  const pdfjs = await import("pdfjs-dist");
  const ver = pdfjs.version || "4.10.38";
  // Worker + cMap + standard fonts from CDN (critical for Hebrew / non-Latin glyphs)
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${ver}/build/pdf.worker.min.mjs`;

  const data = new Uint8Array(await file.arrayBuffer());
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const loadingTask = (pdfjs as any).getDocument({
    data,
    cMapUrl: `https://unpkg.com/pdfjs-dist@${ver}/cmaps/`,
    cMapPacked: true,
    standardFontDataUrl: `https://unpkg.com/pdfjs-dist@${ver}/standard_fonts/`,
    // Prefer embedded fonts; fall back with proper cmap decoding
    useSystemFonts: true,
    disableFontFace: false,
  });
  const doc = await loadingTask.promise;
  const n = Math.min(doc.numPages, maxPages);
  const out: { dataUrl: string; width: number; height: number }[] = [];

  for (let i = 1; i <= n; i++) {
    onProgress?.({
      status: "pdf_render",
      progress: 0.05 + (0.35 * i) / n,
    });
    const page = await doc.getPage(i);
    // Higher scale = clearer Hebrew for fill overlay
    const viewport = page.getViewport({ scale: 2.5 });
    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("CANVAS:לא ניתן לרנדר PDF");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (page as any)
      .render({
        canvasContext: ctx,
        viewport,
        intent: "display",
      })
      .promise;
    // JPEG quality high enough for readable form text
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    out.push({ dataUrl, width: canvas.width, height: canvas.height });
  }
  return out;
}

export async function processUpload(
  file: File,
  onProgress?: OcrProgress
): Promise<{ pages: DocumentPage[]; language: "he" | "en" | "mixed" }> {
  const isImage = /^image\/(jpeg|jpg|png|webp|gif|bmp|tiff|tif)$/i.test(file.type) || /\.(jpe?g|png|webp|gif|bmp|tiff?)$/i.test(file.name);
  const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);

  const isOffice =
    /application\/(msword|vnd\.openxmlformats-officedocument|vnd\.ms-excel|vnd\.ms-powerpoint)/i.test(
      file.type
    ) || /\.(docx?|xlsx?|pptx?)$/i.test(file.name);
  if (isOffice) {
    throw new Error(
      "OFFICE:קובץ Office לא ניתן למילוי ישיר מעל המקור. שמרו כ-PDF או העלו סריקת JPG/PNG של הטופס."
    );
  }

  if (isImage) {
    onProgress?.({ status: "ocr", progress: 0.05 });
    const dataUrl = await fileToDataUrl(file);
    const compressed = await compressDataUrl(dataUrl, 1600, 0.88);
    const { text, words, width, height } = await runOcrOnImage(compressed, onProgress);
    return {
      pages: [
        {
          index: 0,
          text,
          imageDataUrl: compressed,
          words,
          width,
          height,
        },
      ],
      language: detectLang(text),
    };
  }

  if (isPdf) {
    onProgress?.({ status: "reading_pdf", progress: 0.05 });
    // Always rasterize so fill UI has original-looking page background
    let images: { dataUrl: string; width: number; height: number }[];
    try {
      images = await pdfToPageImages(file, onProgress, 20);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      throw new Error(
        `PDF_RENDER:${msg || "כשל ברנדור PDF. נסו לשמור את העמוד כ־JPG/PNG ולהעלות שוב."}`
      );
    }
    if (!images.length) {
      throw new Error("PDF_EMPTY:לא נמצאו עמודים ב־PDF.");
    }

    const pages: DocumentPage[] = [];
    let allText = "";
    for (let i = 0; i < images.length; i++) {
      const img = images[i];
      onProgress?.({
        status: "ocr",
        progress: 0.4 + (0.55 * (i + 1)) / images.length,
      });
      let text = "";
      let words: OcrWord[] = [];
      try {
        const ocr = await runOcrOnImage(img.dataUrl, onProgress);
        text = ocr.text;
        words = ocr.words;
      } catch {
        // OCR optional — image still usable for manual fill
      }
      allText += text + "\n";
      pages.push({
        index: i,
        text,
        imageDataUrl: img.dataUrl,
        words,
        width: img.width,
        height: img.height,
      });
    }

    return {
      pages,
      language: detectLang(allText),
    };
  }

  throw new Error(
    "UNSUPPORTED:פורמט לא נתמך למילוי מעל המקור. השתמשו ב: JPG, PNG, WEBP, GIF, BMP, TIFF או PDF. " +
      "קבצי Word (DOC/DOCX) — שמרו כ-PDF או צלמו/סירקו ל-JPG והעלו."
  );
}

async function compressDataUrl(dataUrl: string, maxSide: number, quality: number): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let { naturalWidth: w, naturalHeight: h } = img;
      const scale = Math.min(1, maxSide / Math.max(w, h));
      w = Math.round(w * scale);
      h = Math.round(h * scale);
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d");
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      resolve(c.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

function detectLang(text: string): "he" | "en" | "mixed" {
  const he = (text.match(/[\u0590-\u05FF]/g) || []).length;
  const en = (text.match(/[A-Za-z]/g) || []).length;
  if (he > 20 && en > 20) return "mixed";
  if (he > en) return "he";
  return "en";
}
