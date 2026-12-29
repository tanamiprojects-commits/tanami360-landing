"use client";
import React, { useState } from "react";
import { Share2, Download, Check, Send, Mail, MessageCircle, Linkedin, ShieldCheck } from "lucide-react";
import { playSensoryCue } from "@/lib/tanami/sensory-engine";

export type SealVariant = "quality" | "document" | "badge";

interface BrandShareSealCardProps {
  variant?: SealVariant;
  title: string;
  subtitle: string;
  verificationId: string;
  scoreLabel?: string;
  shareUrl?: string;
  shareMessage: string;
  onDownloadCertificate?: () => void;
  compact?: boolean;
}

const SEAL_IMAGES: Record<SealVariant, string> = {
  quality: "/images/studio/seal_quality.jpg",
  document: "/images/studio/seal_document.jpg",
  badge: "/images/studio/seal_badge.jpg",
};

export function BrandShareSealCard({
  variant = "quality",
  title,
  subtitle,
  verificationId,
  scoreLabel,
  shareUrl = "https://tanami360.com",
  shareMessage,
  onDownloadCertificate,
  compact = false,
}: BrandShareSealCardProps) {
  const [copied, setCopied] = useState(false);
  const [imgSrc, setImgSrc] = useState<string>(SEAL_IMAGES[variant]);

  const fullShareText = `${shareMessage}\n\nאומת והופק באמצעות Tanami360 Studio:\n${shareUrl}`;
  const encodedText = encodeURIComponent(fullShareText);
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedSubject = encodeURIComponent(title);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullShareText);
      playSensoryCue("success");
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  };

  const handleNativeShare = async () => {
    playSensoryCue("click");
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, text: shareMessage, url: shareUrl });
        return;
      } catch {}
    }
    handleCopy();
  };

  return (
    <div
      dir="rtl"
      className={`rounded-2xl border border-sky-500/30 bg-gradient-to-l from-slate-900 via-slate-950 to-slate-900 shadow-xl ${
        compact ? "p-4" : "p-5 sm:p-6"
      }`}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="relative shrink-0">
            <img
              src={imgSrc}
              onError={() => setImgSrc("/images/studio/tanami360_main_logo.jpg")}
              alt={title}
              className={`${
                compact ? "w-14 h-14" : "w-16 h-16 sm:w-20 sm:h-20"
              } rounded-2xl object-cover border border-emerald-400/40 shadow-lg shadow-sky-500/10`}
            />
            {scoreLabel && (
              <span className="absolute -bottom-2 -left-2 px-2 py-0.5 rounded-lg bg-emerald-500 text-slate-950 font-black text-[11px] shadow">
                {scoreLabel}
              </span>
            )}
          </div>
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>חותמת אימות רשמית · מזהה {verificationId}</span>
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-white leading-snug">{title}</h3>
            <p className="text-xs text-slate-300 leading-relaxed">{subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
          {onDownloadCertificate && (
            <button
              type="button"
              onClick={() => {
                playSensoryCue("success");
                onDownloadCertificate();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold transition shadow"
            >
              <Download className="w-3.5 h-3.5" />
              <span>הורד תעודה חתומה</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copied ? "הועתק לשיתוף!" : "שתף תעודה"}</span>
          </button>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-400 font-medium">שיתוף ישיר לפלטפורמות מסרים:</span>
        <div className="flex flex-wrap items-center gap-1.5">
          <a
            href={`https://whatsapp.com{encodedText}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playSensoryCue("click")}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 font-semibold transition"
          >
            <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
          </a>
          <a
            href={`https://t.me{encodedUrl}&text=${encodeURIComponent(shareMessage)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playSensoryCue("click")}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 font-semibold transition"
          >
            <Send className="w-3.5 h-3.5" /> Telegram
          </a>
          <a
            href={`https://linkedin.com{encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playSensoryCue("click")}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 font-semibold transition"
          >
            <Linkedin className="w-3.5 h-3.5" /> LinkedIn
          </a>
          <a
            href={`mailto:?subject=${encodedSubject}&body=${encodedText}`}
            onClick={() => playSensoryCue("click")}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold transition"
          >
            <Mail className="w-3.5 h-3.5" /> Email
          </a>
        </div>
      </div>
    </div>
  );
}