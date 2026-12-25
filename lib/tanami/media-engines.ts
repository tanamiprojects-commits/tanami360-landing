import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";

export interface OptimizedImageResult {
  originalName: string;
  newName: string;
  originalSize: number;
  newSize: number;
  savedPercent: number;
  blob: Blob;
  previewUrl: string;
}

export async function optimizeImagesBatch(
  files: File[],
  options: {
    format: "image/webp" | "image/jpeg" | "image/png";
    quality: number; // 0.1 - 1.0
    maxWidth?: number;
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

    if (options.maxWidth && width > options.maxWidth) {
      height = Math.round((height * options.maxWidth) / width);
      width = options.maxWidth;
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable");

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

export async function mergePdfFiles(
  files: File[],
  onProgress?: (percent: number) => void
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
    onProgress?.(Math.round(((i + 1) / files.length) * 100));
  }

  const pdfBytes = await mergedPdf.save();
  const blob = new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
  return {
    blob,
    pageCount: mergedPdf.getPageCount(),
    fileName: `Tanami360_Merged_${Date.now()}.pdf`,
  };
}

export async function extractPdfPages(
  file: File,
  fromPage: number,
  toPage: number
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
    qualityScale?: number; // 0.4 - 0.9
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
      const duration = Math.max(1, video.duration || 5);
      const scale = options.qualityScale ?? 0.65;
      const width = Math.max(320, Math.round(video.videoWidth * scale));
      const height = Math.max(180, Math.round(video.videoHeight * scale));

      const targetBitsPerSec = options.targetSizeMb
        ? Math.max(250_000, Math.floor((options.targetSizeMb * 8 * 1024 * 1024 * 0.85) / duration))
        : Math.max(450_000, Math.floor((file.size * 8 * 0.45) / duration));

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
        const ext = options.mode === "audio-only" ? "webm" : "webm";
        resolve({
          blob: outBlob,
          fileName: `${baseName}_Tanami360.${ext}`,
          originalSize: file.size,
          newSize: outBlob.size,
        });
      };

      recorder.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("שגיאה בעיבוד המדיה בדפדפן"));
      };

      const renderFrame = () => {
        if (video.paused || video.ended) return;
        if (options.mode === "video-compress" && ctx) {
          ctx.drawImage(video, 0, 0, width, height);
        }
        onProgress?.(Math.min(99, Math.round((video.currentTime / duration) * 100)));
        requestAnimationFrame(renderFrame);
      };

      video.onended = () => {
        onProgress?.(100);
        if (recorder.state !== "inactive") recorder.stop();
      };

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