"use client";

import { useEffect, useRef, useState } from "react";

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (dataUrl: string) => void;
  locale: "he" | "en";
}

export function SignaturePad({ open, onClose, onSave, locale }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [hasInk, setHasInk] = useState(false);

  useEffect(() => {
    if (!open) return;
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    // Hi-DPI
    const rect = c.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.floor(rect.width * dpr);
    c.height = Math.floor(rect.height * dpr);
    ctx.scale(dpr, dpr);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, rect.width, rect.height);
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    setHasInk(false);
  }, [open]);

  if (!open) return null;

  const pos = (e: React.PointerEvent) => {
    const c = canvasRef.current!;
    const r = c.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const down = (e: React.PointerEvent) => {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    drawing.current = true;
    last.current = pos(e);
  };

  const move = (e: React.PointerEvent) => {
    if (!drawing.current || !last.current) return;
    const c = canvasRef.current!;
    const ctx = c.getContext("2d")!;
    const p = pos(e);
    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last.current = p;
    setHasInk(true);
  };

  const up = () => {
    drawing.current = false;
    last.current = null;
  };

  const clear = () => {
    const c = canvasRef.current!;
    const ctx = c.getContext("2d")!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.scale(dpr, dpr);
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    setHasInk(false);
  };

  const save = () => {
    const c = canvasRef.current!;
    // Export transparent background: redraw ink only would be complex;
    // white bg is fine for overlay — we'll composite as image
    const url = c.toDataURL("image/png"); try { localStorage.setItem("smartform-saved-signature", url); } catch { /* ignore */ } onSave(url);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/50 sm:items-center" role="dialog" aria-modal>
      <div className="w-full max-w-lg rounded-t-2xl bg-slate-900/90 p-4 shadow-xl sm:rounded-2xl sm:p-6">
        <h3 className="text-lg font-bold text-white">
          {locale === "he" ? "ציירו את החתימה" : "Draw your signature"}
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          {locale === "he"
            ? "השתמשו בעכבר או באצבע. החתימה תופיע בגודל המסגרת שסימנתם בטופס."
            : "Use mouse or finger. Signature will fit the box you marked on the form."}
        </p>
        <div className="mt-3 overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-slate-900/90">
          <canvas
            ref={canvasRef}
            className="h-40 w-full touch-none sm:h-48"
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerLeave={up}
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={save}
            disabled={!hasInk}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
          >
            {locale === "he" ? "שמור חתימה" : "Save signature"}
          </button>
          <button type="button" onClick={clear} className="rounded-lg border px-4 py-2 text-sm">
            {locale === "he" ? "נקה" : "Clear"}
          </button>
          <button type="button" onClick={onClose} className="rounded-lg border px-4 py-2 text-sm">
            {locale === "he" ? "ביטול" : "Cancel"}
          </button>
        </div>
      </div>
    </div>
  );
}
