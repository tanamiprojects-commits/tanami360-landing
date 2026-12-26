"use client";

import type { BBox, DocumentJob, ExtractedField } from "@/types/document";

let fontLoadPromise: Promise<string> | null = null;

async function ensureHebrewCanvasFont(): Promise<string> {
  const family = "DejaVuSansCanvas";
  if (!fontLoadPromise) {
    fontLoadPromise = (async () => {
      try {
        const res = await fetch("/fonts/DejaVuSans.ttf");
        if (!res.ok) throw new Error("font fetch failed");
        const buf = await res.arrayBuffer();
        const face = new FontFace(family, buf);
        await face.load();
        document.fonts.add(face);
        await document.fonts.ready;
        return family;
      } catch {
        return "Arial";
      }
    })();
  }
  return fontLoadPromise;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = src;
  });
}

function normalizeBox(box: BBox, w: number, h: number): BBox {
  let { x0, y0, x1, y1 } = box;
  if (x1 < x0) [x0, x1] = [x1, x0];
  if (y1 < y0) [y0, y1] = [y1, y0];
  if (x1 - x0 < 4) x1 = Math.min(w - 1, x0 + 8);
  if (y1 - y0 < 4) y1 = Math.min(h - 1, y0 + 8);
  return {
    x0: Math.max(0, Math.min(x0, w - 2)),
    y0: Math.max(0, Math.min(y0, h - 2)),
    x1: Math.max(x0 + 2, Math.min(x1, w)),
    y1: Math.max(y0 + 2, Math.min(y1, h)),
  };
}

function drawTextInBox(
  ctx: CanvasRenderingContext2D,
  text: string,
  box: BBox,
  fontFamily: string,
  opts?: { note?: boolean }
) {
  const w = box.x1 - box.x0;
  const h = box.y1 - box.y0;
  if (w < 2 || h < 2) return;

  ctx.save();
  if (opts?.note) {
    ctx.fillStyle = "rgba(254, 243, 199, 0.92)";
  } else {
    ctx.fillStyle = "rgba(255,255,255,0.9)";
  }
  ctx.fillRect(box.x0, box.y0, w, h);

  const hasHebrew = /[\u0590-\u05FF]/.test(text);
  let fontSize = Math.min(h * 0.78, 36);
  fontSize = Math.max(10, fontSize);
  ctx.font = `600 ${fontSize}px ${fontFamily}, Arial, sans-serif`;
  ctx.fillStyle = "#0f172a";
  ctx.textBaseline = "middle";
  if (hasHebrew) {
    ctx.direction = "rtl";
    ctx.textAlign = "right";
  } else {
    ctx.direction = "ltr";
    ctx.textAlign = "left";
  }
  const maxW = Math.max(8, w - 6);
  while (fontSize > 9 && ctx.measureText(text).width > maxW) {
    fontSize -= 0.5;
    ctx.font = `600 ${fontSize}px ${fontFamily}, Arial, sans-serif`;
  }
  const x = hasHebrew ? box.x1 - 3 : box.x0 + 3;
  ctx.fillText(text, x, (box.y0 + box.y1) / 2, maxW);
  ctx.restore();
}

export async function renderFilledPage(
  imageDataUrl: string,
  fields: ExtractedField[],
  pageIndex: number,
  storedWidth?: number,
  storedHeight?: number
): Promise<string> {
  const fontFamily = await ensureHebrewCanvasFont();
  const img = await loadImage(imageDataUrl);
  const srcW = img.naturalWidth;
  const srcH = img.naturalHeight;
  const MAX = 1800;
  const scale = Math.min(1, MAX / Math.max(srcW, srcH));
  const w = Math.max(1, Math.round(srcW * scale));
  const h = Math.max(1, Math.round(srcH * scale));
  const sx = storedWidth && storedWidth > 0 ? w / storedWidth : scale;
  const sy = storedHeight && storedHeight > 0 ? h / storedHeight : scale;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not available");
  ctx.drawImage(img, 0, 0, w, h);

  for (const f of fields.filter((x) => x.pageIndex === pageIndex)) {
    if (!f.valueBBox) continue;
    const box = normalizeBox(
      f.manual
        ? {
            x0: f.valueBBox.x0 * scale,
            y0: f.valueBBox.y0 * scale,
            x1: f.valueBBox.x1 * scale,
            y1: f.valueBBox.y1 * scale,
          }
        : {
            x0: f.valueBBox.x0 * sx,
            y0: f.valueBBox.y0 * sy,
            x1: f.valueBBox.x1 * sx,
            y1: f.valueBBox.y1 * sy,
          },
      w,
      h
    );

    if (f.type === "checkbox") {
      if (!f.checked) continue;
      const size = Math.min(box.x1 - box.x0, box.y1 - box.y0) * 0.85;
      ctx.save();
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.fillRect(box.x0, box.y0, box.x1 - box.x0, box.y1 - box.y0);
      ctx.font = `700 ${size}px ${fontFamily}, Arial`;
      ctx.fillStyle = "#15803d";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("✓", (box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2);
      ctx.restore();
      continue;
    }

    if ((f.type === "signature" || f.type === "image") && f.imageDataUrl) {
      try {
        const overlay = await loadImage(f.imageDataUrl);
        // Contain fit inside box
        const bw = box.x1 - box.x0;
        const bh = box.y1 - box.y0;
        const ratio = Math.min(bw / overlay.naturalWidth, bh / overlay.naturalHeight);
        const dw = overlay.naturalWidth * ratio;
        const dh = overlay.naturalHeight * ratio;
        const dx = box.x0 + (bw - dw) / 2;
        const dy = box.y0 + (bh - dh) / 2;
        if (f.type === "signature") {
          // slight white underlay for contrast
          ctx.fillStyle = "rgba(255,255,255,0.5)";
          ctx.fillRect(box.x0, box.y0, bw, bh);
        }
        ctx.drawImage(overlay, dx, dy, dw, dh);
      } catch {
        /* skip broken image */
      }
      continue;
    }

    const text = (f.value || "").trim();
    if (!text) continue;
    drawTextInBox(ctx, text, box, fontFamily, { note: f.type === "note" });
  }

  return canvas.toDataURL("image/jpeg", 0.93);
}

export async function exportJobPdf(job: DocumentJob, _locale?: "he" | "en"): Promise<Blob> {
  void _locale;
  if (!job.pages.some((p) => !!p.imageDataUrl)) {
    throw new Error("NO_IMAGE:חסרה תמונת רקע למסמך. העלו JPG/PNG או PDF סרוק מחדש.");
  }
  const { jsPDF } = await import("jspdf");
  let doc: InstanceType<typeof jsPDF> | null = null;

  for (let i = 0; i < job.pages.length; i++) {
    const page = job.pages[i];
    if (!page.imageDataUrl) continue;
    const filledDataUrl = await renderFilledPage(
      page.imageDataUrl,
      job.fields,
      page.index,
      page.width,
      page.height
    );
    const img = await loadImage(filledDataUrl);
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const ratio = Math.min(210 / w, 297 / h);
    const pw = w * ratio;
    const ph = h * ratio;
    const orientation = w >= h ? "landscape" : "portrait";
    if (!doc) {
      doc = new jsPDF({ orientation, unit: "mm", format: "a4", compress: true });
    } else {
      doc.addPage("a4", orientation);
    }
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    doc.addImage(filledDataUrl, "JPEG", (pageW - pw) / 2, (pageH - ph) / 2, pw, ph);
  }
  if (!doc) throw new Error("No pages");
  return doc.output("blob");
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  // iOS needs the node and the URL to stay alive after the click
  window.setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 4000);
}
