"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Volume2, VolumeX, Sparkles, X, Play, CheckCircle2,
  AlertTriangle, Zap, MousePointerClick, BookOpen, ArrowUpLeft,
} from "lucide-react";
import {
  SENSORY_PROFILES,
  SENSORY_DICTIONARY,
  BRAND_MODULES_DICTIONARY,
  SensoryProfile,
  playSensoryCue,
} from "@/lib/tanami/sensory-engine";

interface SensoryDictionaryModalProps {
  open: boolean;
  onClose: () => void;
  currentProfile: SensoryProfile;
  onChangeProfile: (p: SensoryProfile) => void;
}

export default function SensoryDictionaryModal({
  open,
  onClose,
  currentProfile,
  onChangeProfile,
}: SensoryDictionaryModalProps) {
  const [tab, setTab] = useState<"effects" | "modules">("effects");

  if (!open) return null;

  const getCueIcon = (cue: string) => {
    if (cue === "start") return <Zap className="h-4 w-4 text-sky-400" />;
    if (cue === "success") return <CheckCircle2 className="h-4 w-4 text-emerald-400" />;
    if (cue === "error") return <AlertTriangle className="h-4 w-4 text-rose-400" />;
    return <MousePointerClick className="h-4 w-4 text-amber-400" />;
  };

  return (
    <div dir="rtl" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700/80 bg-slate-900 p-5 sm:p-6 shadow-2xl text-slate-100 space-y-5">
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <img src="/brand/tanami360_main_logo.png" alt="Tanami360 Studio" className="h-10 w-10 rounded-xl border border-sky-500/30 object-cover" />
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-sky-400" />
                מילון אפקטים, צלילים ופעולות — Tanami360 Studio
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                התאמת חוויית השמע והמשוב הוויזואלי (כולל שקט מוחלט) + מדריך מלא לכל פעולה במותג
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:text-white"
            aria-label="סגור"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* בחירת פרופיל שמע ואפקטים */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-sky-300 flex items-center gap-1.5">
              {currentProfile === "silent" ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-emerald-400" />}
              בחירת מצב חוויה ושמע (נשמר ומסונכרן לפרופיל שלך):
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {SENSORY_PROFILES.map((item) => {
              const active = currentProfile === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onChangeProfile(item.id);
                    if (item.id !== "silent" && item.id !== "visual-only") {
                      playSensoryCue("success", item.id);
                    }
                  }}
                  className={`text-right rounded-xl border p-3 transition ${
                    active
                      ? "border-sky-400 bg-sky-500/15 shadow-md"
                      : "border-slate-800 bg-slate-950/70 hover:border-slate-600"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-xs font-bold text-white">{item.label}</span>
                    <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-sky-300">{item.badge}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{item.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* לשוניות המילון */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <button
            type="button"
            onClick={() => setTab("effects")}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === "effects" ? "bg-sky-500 text-slate-950" : "bg-slate-950 text-slate-300 border border-slate-800"
            }`}
          >
            מילון הצלילים והאפקטים (4 מצבים)
          </button>
          <button
            type="button"
            onClick={() => setTab("modules")}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === "modules" ? "bg-sky-500 text-slate-950" : "bg-slate-950 text-slate-300 border border-slate-800"
            }`}
          >
            מילון כל הפעולות והכלים במותג ({BRAND_MODULES_DICTIONARY.length})
          </button>
        </div>

        {tab === "effects" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {SENSORY_DICTIONARY.map((entry) => (
              <div key={entry.cue} className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-sm text-white">
                    {getCueIcon(entry.cue)}
                    {entry.title}
                  </div>
                  <button
                    type="button"
                    onClick={() => playSensoryCue(entry.cue, currentProfile === "silent" ? "studio-pro" : currentProfile)}
                    className="inline-flex items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-[11px] font-semibold text-sky-300 hover:bg-sky-500/25"
                  >
                    <Play className="h-3 w-3" /> בדוק אפקט
                  </button>
                </div>
                <div className="text-[11px] text-emerald-300/90">אפקט חזותי: {entry.visualEffect}</div>
                <p className="text-xs text-slate-300 leading-relaxed">{entry.meaning}</p>
                <p className="text-[11px] text-slate-400">מתי מופעל: {entry.examples}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {BRAND_MODULES_DICTIONARY.map((mod) => (
              <div key={mod.path} className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 flex gap-3 items-start">
                <img src={mod.image} alt={mod.title} className="h-16 w-24 rounded-lg object-cover border border-slate-800 shrink-0" />
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-xs text-white truncate">{mod.title}</div>
                    <Link
                      href={mod.path}
                      onClick={onClose}
                      className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-sky-400 hover:underline shrink-0"
                    >
                      פתח <ArrowUpLeft className="h-3 w-3" />
                    </Link>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{mod.capabilities}</p>
                  <p className="text-[11px] text-emerald-300">✓ תוצאה מאומתת: {mod.verifiedOutcome}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}