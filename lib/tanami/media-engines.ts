import { PDFDocument, rgb, StandardFonts, degrees } from "pdf-lib";
import JSZip from "jszip";

export interface OptimizedImageResult {
  originalName: string;
  newName: string;
  originalSize: number;
  newSize: number;
  savedPercent: number;
  width: number;
  height: number;
  blob: Blob;
  previewUrl: string;
}

export async function optimizeImagesBatch(
  files: File[],
  options: {
    format: "image/webp" | "image/jpeg" | "image/png";
    quality: number;
    maxWidth?: number;
    filterMode?: "none" | "grayscale" | "high-contrast" | "bright";
  },
  onProgress?: (percent: number) => void
): Promise<{ results: OptimizedImageResult[]; zipBlob?: Blob }> {
  const results: OptimizedImageResult[] = [];
  const zip = new JSZip();
  const extMap = {
    "image/webp": "webp",
    "image/jpeg": "jpg",
    "image/png": "png",
  };
  const targetExt = extMap[options.format];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const bitmap = await createImageBitmap(file);
    let width = bitmap.width;
    let height = bitmap.height;

    if (options.maxWidth && options.maxWidth > 0 && width > options.maxWidth) {
      height = Math.round((height * options.maxWidth) / width);
      width = options.maxWidth;
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable");

    if (options.filterMode === "grayscale") ctx.filter = "grayscale(100%) contrast(115%)";
    else if (options.filterMode === "high-contrast") ctx.filter = "contrast(135%) saturate(110%)";
    else if (options.filterMode === "bright") ctx.filter = "brightness(112%) contrast(105%)";
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Image conversion failed"))),
        options.format,
        options.quality
      );
    });

    const baseName = file.name.replace(/\.[^/.]+$/, "");
    const newName = `${baseName}_tanami360.${targetExt}`;
    const savedPercent = Math.max(
      0,
      Math.round(((file.size - blob.size) / file.size) * 100)
    );

    results.push({
      originalName: file.name,
      newName,
      originalSize: file.size,
      newSize: blob.size,
      savedPercent,
      width,
      height,
      blob,
      previewUrl: URL.createObjectURL(blob),
    });

    zip.file(newName, blob);
    onProgress?.(Math.round(((i + 1) / files.length) * 100));
  }

  let zipBlob: Blob | undefined;
  if (results.length > 1) {
    zipBlob = await zip.generateAsync({ type: "blob" });
  }

  return { results, zipBlob };
}

export interface PdfEnhanceOptions {
  rotateDeg?: 0 | 90 | 180 | 270;
  watermarkText?: string;
  addPageNumbers?: boolean;
  reverseOrder?: boolean;
}

async function applyPdfEnhancements(doc: PDFDocument, opts?: PdfEnhanceOptions) {
  if (!opts) return;
  const pages = doc.getPages();
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const total = pages.length;

  pages.forEach((page, idx) => {
    if (opts.rotateDeg) {
      const current = page.getRotation().angle;
      page.setRotation(degrees((current + opts.rotateDeg) % 360));
    }

    const { width, height } = page.getSize();

    if (opts.watermarkText && opts.watermarkText.trim()) {
      const wm = opts.watermarkText.trim().slice(0, 42);
      page.drawText(wm, {
        x: Math.max(40, width * 0.18),
        y: height * 0.48,
        size: 32,
        font,
        color: rgb(0.45, 0.55, 0.7),
        opacity: 0.22,
        rotate: degrees(32),
      });
    }

    if (opts.addPageNumbers) {
      const label = `Page ${idx + 1} / ${total}  |  Tanami360 Studio`;
      page.drawText(label, {
        x: Math.max(24, width / 2 - 75),
        y: 18,
        size: 9,
        font,
        color: rgb(0.35, 0.4, 0.48),
      });
    }
  });
}

export async function mergePdfFiles(
  files: File[],
  onProgress?: (percent: number) => void,
  enhance?: PdfEnhanceOptions
): Promise<{ blob: Blob; pageCount: number; fileName: string }> {
  const mergedPdf = await PDFDocument.create();

  for (let i = 0; i < files.length; i++) {
    const arrayBuffer = await files[i].arrayBuffer();
    const donorPdf = await PDFDocument.load(arrayBuffer);
    const copiedPages = await mergedPdf.copyPages(
      donorPdf,
      donorPdf.getPageIndices()
    );
    copiedPages.forEach((page) => mergedPdf.addPage(page));
    onProgress?.(Math.round(((i + 1) / files.length) * 90));
  }

  await applyPdfEnhancements(mergedPdf, enhance);
  onProgress?.(100);

  const pdfBytes = await mergedPdf.save();
  const blob = new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
  return {
    blob,
    pageCount: mergedPdf.getPageCount(),
    fileName: `Tanami360_Pro_PDF_${Date.now()}.pdf`,
  };
}

export async function extractPdfPages(
  file: File,
  fromPage: number,
  toPage: number,
  enhance?: PdfEnhanceOptions
): Promise<{ blob: Blob; pageCount: number; fileName: string }> {
  const arrayBuffer = await file.arrayBuffer();
  const srcPdf = await PDFDocument.load(arrayBuffer);
  const totalPages = srcPdf.getPageCount();

  const start = Math.max(1, Math.min(fromPage, totalPages)) - 1;
  const end = Math.max(start + 1, Math.min(toPage, totalPages)) - 1;

  const newPdf = await PDFDocument.create();
  const indices: number[] = [];
  for (let p = start; p <= end; p++) indices.push(p);

  const copied = await newPdf.copyPages(srcPdf, indices);
  copied.forEach((page) => newPdf.addPage(page));

  await applyPdfEnhancements(newPdf, enhance);

  const pdfBytes = await newPdf.save();
  const blob = new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
  const baseName = file.name.replace(/\.[^/.]+$/, "");
  return {
    blob,
    pageCount: newPdf.getPageCount(),
    fileName: `${baseName}_p${start + 1}-${end + 1}_Tanami360.pdf`,
  };
}

export async function compressMediaClientSide(
  file: File,
  options: {
    mode: "video-compress" | "audio-only";
    targetSizeMb?: number;
    qualityScale?: number;
    trimStartSec?: number;
    trimEndSec?: number;
  },
  onProgress?: (percent: number) => void
): Promise<{ blob: Blob; fileName: string; originalSize: number; newSize: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.src = url;
    video.muted = false;
    video.playsInline = true;
    video.crossOrigin = "anonymous";

    video.onloadedmetadata = () => {
      const fullDuration = Math.max(1, video.duration || 5);
      const startSec = Math.max(0, Math.min(options.trimStartSec ?? 0, fullDuration - 0.5));
      const endSec =
        options.trimEndSec && options.trimEndSec > startSec
          ? Math.min(options.trimEndSec, fullDuration)
          : fullDuration;
      const clipDuration = Math.max(0.5, endSec - startSec);

      const scale = options.qualityScale ?? 0.65;
      const width = Math.max(320, Math.round(video.videoWidth * scale));
      const height = Math.max(180, Math.round(video.videoHeight * scale));

      const targetBitsPerSec = options.targetSizeMb
        ? Math.max(250_000, Math.floor((options.targetSizeMb * 8 * 1024 * 1024 * 0.85) / clipDuration))
        : Math.max(450_000, Math.floor((file.size * 8 * 0.45) / fullDuration));

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");

      const audioCtx = new AudioContext();
      const source = audioCtx.createMediaElementSource(video);
      const dest = audioCtx.createMediaStreamDestination();
      source.connect(dest);

      const tracks: MediaStreamTrack[] = [...dest.stream.getAudioTracks()];
      if (options.mode === "video-compress") {
        const canvasStream = canvas.captureStream(24);
        tracks.push(...canvasStream.getVideoTracks());
      }

      const combinedStream = new MediaStream(tracks);
      const mimeType =
        options.mode === "audio-only"
          ? MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
            ? "audio/webm;codecs=opus"
            : "audio/webm"
          : MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
          ? "video/webm;codecs=vp9,opus"
          : "video/webm";

      const recorder = new MediaRecorder(combinedStream, {
        mimeType,
        bitsPerSecond: options.mode === "audio-only" ? 128_000 : targetBitsPerSec,
      });

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        URL.revokeObjectURL(url);
        audioCtx.close().catch(() => {});
        const outBlob = new Blob(chunks, { type: mimeType });
        const baseName = file.name.replace(/\.[^/.]+$/, "");
        resolve({
          blob: outBlob,
          fileName: `${baseName}_Tanami360Pro.webm`,
          originalSize: file.size,
          newSize: outBlob.size,
        });
      };

      recorder.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("שגיאה בעיבוד המדיה בדפדפן"));
      };

      const finishEarly = () => {
        video.pause();
        onProgress?.(100);
        if (recorder.state !== "inactive") recorder.stop();
      };

      const renderFrame = () => {
        if (video.paused || video.ended) return;
        if (video.currentTime >= endSec) {
          finishEarly();
          return;
        }
        if (options.mode === "video-compress" && ctx) {
          ctx.drawImage(video, 0, 0, width, height);
        }
        const elapsed = Math.max(0, video.currentTime - startSec);
        onProgress?.(Math.min(99, Math.round((elapsed / clipDuration) * 100)));
        requestAnimationFrame(renderFrame);
      };

      video.onended = finishEarly;
      video.currentTime = startSec;

      recorder.start(250);
      video
        .play()
        .then(() => renderFrame())
        .catch((err) => {
          URL.revokeObjectURL(url);
          reject(err);
        });
    };

    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("לא ניתן לטעון את קובץ המדיה בפורמט זה בדפדפן"));
    };
  });
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}
export async function imagesToPdf(
  files: File[],
  onProgress?: (percent: number) => void,
  enhance?: PdfEnhanceOptions
): Promise<{ blob: Blob; pageCount: number; fileName: string }> {
  const pdfDoc = await PDFDocument.create();
  const ordered = enhance?.reverseOrder ? [...files].reverse() : files;

  for (let i = 0; i < ordered.length; i++) {
    const file = ordered[i];
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close();

    const jpgBlob = await new Promise<Blob>((res, rej) =>
      canvas.toBlob((b) => (b ? res(b) : rej(new Error("Image encode failed"))), "image/jpeg", 0.92)
    );
    const jpgBytes = await jpgBlob.arrayBuffer();
    const embedded = await pdfDoc.embedJpg(jpgBytes);
    const page = pdfDoc.addPage([embedded.width, embedded.height]);
    page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
    onProgress?.(Math.round(((i + 1) / ordered.length) * 90));
  }

  await applyPdfEnhancements(pdfDoc, enhance);
  onProgress?.(100);
  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
  return {
    blob,
    pageCount: pdfDoc.getPageCount(),
    fileName: `Tanami360_ScannedDocs_${Date.now()}.pdf`,
  };
}