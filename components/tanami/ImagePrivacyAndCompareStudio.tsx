"use client";

import React, { useEffect, useRef, useState } from "react";
import { EyeOff, SplitSquareHorizontal, RotateCcw, Download, ShieldCheck } from "lucide-react";
import { OptimizedImageResult, formatBytes } from "@/lib/tanami/media-engines";
import { playSensoryCue } from "@/lib/tanami/sensory-engine";

interface RedactBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function ImagePrivacyAndCompareStudio({
  item,
  originalFile,
}: {
  item: OptimizedImageResult;
  originalFile?: File;
}) {
  const [tab, setTab] = useState<"compare" | "redact">("compare");
  const [splitPct, setSplitPct] = useState<number>(50);
  const [origUrl, setOrigUrl] = useState<string>("");
  const [boxes, setBoxes] = useState<RedactBox[]>([]);
  const [drawing, setDrawing] = useState<RedactBox | null>(null);
  const [redactStyle, setRedactStyle] = useState<"blur" | "solid">("blur");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!originalFile) return;
    const u = URL.createObjectURL(originalFile);
    setOrigUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [originalFile]);

  useEffect(() => {
    if (tab !== "redact" || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.src = item.previewUrl;
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);

      const allBoxes = drawing ? [...boxes, drawing] : boxes;
      allBoxes.forEach((b) => {
        const rx = b.w < 0 ? b.x + b.w : b.x;
        const ry = b.h < 0 ? b.y + b.h : b.y;
        const rw = Math.abs(b.w);
        const rh = Math.abs(b.h);
        if (rw < 4 || rh < 4) return;

        if (redactStyle === "blur") {
          ctx.save();
          ctx.beginPath();
          ctx.rect(rx, ry, rw, rh);
          ctx.clip();
          ctx.filter = "blur(18px)";
          ctx.drawImage(img, 0, 0);
          ctx.restore();
          ctx.strokeStyle = "rgba(56, 189, 248, 0.7)";
          ctx.lineWidth = 2;
          ctx.strokeRect(rx, ry, rw, rh);
        } else {
          ctx.fillStyle = "#020617";
          ctx.fillRect(rx, ry, rw, rh);
        }
      });
    };
  }, [tab, item.previewUrl, boxes, drawing, redactStyle]);

  const getRelCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handleDownloadRedacted = () => {
    if (!canvasRef.current) return;
    playSensoryCue("success");
    const url = canvasRef.current.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = item.newName.replace(/\.[^/.]+$/, "_REDACTED.png");
    a.click();
  };

  return (
    <div className="mt-4 rounded-2xl border border-sky-500/30 bg-slate-950/90 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => { playSensoryCue("click"); setTab("compare"); }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              tab === "compare" ? "bg-sky-500 text-slate-950" : "bg-slate-900 text-slate-300 border border-slate-700"
            }`}
          >
            <SplitSquareHorizontal className="h-3.5 w-3.5" />
            השוואת איכות לפני / אחרי
          </button>
          <button
            type="button"
            onClick={() => { playSensoryCue("click"); setTab("redact"); }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              tab === "redact" ? "bg-amber-500 text-slate-950" : "bg-slate-900 text-slate-300 border border-slate-700"
            }`}
          >
            <EyeOff className="h-3.5 w-3.5" />
            צנזור וטשטוש פרטיות (Privacy Blur)
          </button>
        </div>

        <span className="text-[11px] text-emerald-300 font-semibold">
          {formatBytes(item.originalSize)} ← {formatBytes(item.newSize)} (חיסכון {item.savedPercent}%)
        </span>
      </div>

      {tab === "compare" ? (
        <div className="space-y-2">
          <div className="relative w-full max-h-80 overflow-hidden rounded-xl border border-slate-800 bg-slate-900 select-none">
            <img src={item.previewUrl} alt="After" className="w-full max-h-80 object-contain mx-auto block" />
            {origUrl && (
              <div
                className="absolute inset-y-0 right-0 overflow-hidden border-l-2 border-sky-400"
                style={{ width: `${splitPct}%` }}
              >
                <img src={origUrl} alt="Before" className="w-full max-h-80 object-contain mx-auto block" />
              </div>
            )}
            <div className="absolute top-2 right-2 rounded-md bg-slate-950/85 px-2 py-0.5 text-[10px] font-bold text-slate-300">
              מקור ({formatBytes(item.originalSize)})
            </div>
            <div className="absolute top-2 left-2 rounded-md bg-emerald-950/90 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
              מעובד ({formatBytes(item.newSize)})
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span>גרור להשוואה:</span>
            <input
              type="range"
              min={0}
              max={100}
              value={splitPct}
              onChange={(e) => setSplitPct(Number(e.target.value))}
              className="flex-1 accent-sky-400"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-300">גרור מלבן על גבי התמונה מעל פרטים רגישים (ת.ז, לוחית רישוי, טלפון):</span>
            <div className="flex items-center gap-2">
              <select
                value={redactStyle}
                onChange={(e) => setRedactStyle(e.target.value as "blur" | "solid")}
                className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-white"
              >
                <option value="blur">טשטוש אופטי (Gaussian Blur)</option>
                <option value="solid">השחרה מלאה (Solid Blackout)</option>
              </select>
              {boxes.length > 0 && (
                <button
                  type="button"
                  onClick={() => setBoxes([])}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-xs text-slate-300 hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" /> נקה
                </button>
              )}
              <button
                type="button"
                onClick={handleDownloadRedacted}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-1 text-xs font-bold text-white"
              >
                <Download className="h-3.5 w-3.5" /> הורד תמונה מצונזרת
              </button>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            onMouseDown={(e) => {
              const pt = getRelCoords(e);
              setDrawing({ x: pt.x, y: pt.y, w: 0, h: 0 });
            }}
            onMouseMove={(e) => {
              if (!drawing) return;
              const pt = getRelCoords(e);
              setDrawing({ ...drawing, w: pt.x - drawing.x, h: pt.y - drawing.y });
            }}
            onMouseUp={() => {
              if (drawing && Math.abs(drawing.w) > 4 && Math.abs(drawing.h) > 4) {
                setBoxes((prev) => [...prev, drawing]);
                playSensoryCue("click");
              }
              setDrawing(null);
            }}
            className="w-full max-h-80 object-contain rounded-xl border border-slate-700 bg-slate-900 cursor-crosshair"
          />

          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            הצנזור מתבצע ברמת הפיקסלים בדפדפן — המידע המטושטש נמחק לצמיתות מהקובץ המיוצא.
          </div>
        </div>
      )}
    </div>
  );
}