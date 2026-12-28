"use client";

import React, { useRef, useState } from "react";
import { Film, Camera, Download, ShieldCheck, Info } from "lucide-react";
import { playSensoryCue } from "@/lib/tanami/sensory-engine";
import { formatBytes } from "@/lib/tanami/media-engines";

export function MediaEnterpriseWorkbench() {
  const [videoUrl, setVideoUrl] = useState<string>("");
  const [meta, setMeta] = useState<{ name: string; size: string; res: string; duration: string } | null>(null);
  const [snapUrl, setSnapUrl] = useState<string>("");
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const handleLoadVideo = (file: File) => {
    playSensoryCue("start");
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    const u = URL.createObjectURL(file);
    setVideoUrl(u);
    setSnapUrl("");
    setMeta({
      name: file.name,
      size: formatBytes(file.size),
      res: "טוען...",
      duration: "טוען...",
    });
  };

  const captureFrame = () => {
    const v = videoRef.current;
    if (!v) return;
    playSensoryCue("start");
    const canvas = document.createElement("canvas");
    canvas.width = v.videoWidth || 1280;
    canvas.height = v.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
    setSnapUrl(canvas.toDataURL("image/png"));
    playSensoryCue("success");
  };

  return (
    <div dir="rtl" className="mt-8 rounded-2xl border border-purple-500/30 bg-slate-950/90 p-5 space-y-4 shadow-xl">
      <div className="border-b border-slate-800 pb-3">
        <div className="text-xs font-bold text-purple-400">Media Studio Enterprise • ניתוח מדיה ולכידת פריימים</div>
        <h3 className="text-base font-extrabold text-white">חילוץ תמונת שער (Thumbnail) ברזולוציה מלאה ובדיקת נתוני וידאו</h3>
      </div>

      <label className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-700 hover:border-purple-500 bg-slate-900/70 p-4 text-xs font-bold text-white cursor-pointer">
        <Film className="h-4 w-4 text-purple-400" />
        <span>{meta ? `נטען: ${meta.name}` : "בחר קובץ וידאו לניתוח טכני ולכידת תמונת שער (PNG)"}</span>
        <input
          type="file"
          accept="video/*"
          className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleLoadVideo(f); }}
        />
      </label>

      {videoUrl && (
        <div className="space-y-3">
          {meta && (
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1 text-purple-300 font-bold"><Info className="h-3.5 w-3.5" /> נתוני קובץ:</span>
              <span>רזולוציה: <strong>{meta.res}</strong></span>
              <span>משך: <strong>{meta.duration}</strong></span>
              <span>משקל: <strong>{meta.size}</strong></span>
            </div>
          )}

          <video
            ref={videoRef}
            src={videoUrl}
            controls
            onLoadedMetadata={(e) => {
              const v = e.currentTarget;
              playSensoryCue("success");
              setMeta((prev) =>
                prev
                  ? {
                      ...prev,
                      res: `${v.videoWidth}x${v.videoHeight}px`,
                      duration: `${v.duration.toFixed(1)} שניות`,
                    }
                  : null
              );
            }}
            className="w-full max-h-72 rounded-xl border border-slate-800 bg-black"
          />

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={captureFrame}
              className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 px-4 py-2 text-xs font-bold text-white"
            >
              <Camera className="h-4 w-4" />
              <span>לכוד פריים נוכחי כתמונת PNG חדה</span>
            </button>

            {snapUrl && (
              <a
                href={snapUrl}
                download={`Tanami360_Frame_${Date.now()}.png`}
                onClick={() => playSensoryCue("success")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-bold text-white"
              >
                <Download className="h-4 w-4" />
                <span>הורד תמונת שער (PNG)</span>
              </a>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
        ניתוח הווידאו ולכידת הפריימים מתבצעים 100% בדפדפן ללא העלאה לשרת.
      </div>
    </div>
  );
}