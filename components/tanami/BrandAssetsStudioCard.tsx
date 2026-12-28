"use client";
import React, { useState } from "react";
import { Image as ImageIcon, RotateCcw, Upload, Check, Sparkles, SlidersHorizontal } from "lucide-react";
import {
  BrandAssetsRegistry,
  BrandAssetItem,
  DEFAULT_BRAND_ASSETS,
  STUDIO_PRESET_GALLERY,
  AssetPosition,
} from "@/lib/tanami/brand-assets-engine";

interface Props {
  registry: BrandAssetsRegistry;
  onChange: (next: BrandAssetsRegistry) => void;
}

export default function BrandAssetsStudioCard({ registry, onChange }: Props) {
  const assetList = Object.values(registry.items);
  const [selectedId, setSelectedId] = useState<string>("dashboardHero");
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  const current: BrandAssetItem = registry.items[selectedId] || DEFAULT_BRAND_ASSETS.items.dashboardHero;

  const updateCurrent = (patch: Partial<BrandAssetItem>) => {
    onChange({
      updatedAt: new Date().toISOString(),
      items: {
        ...registry.items,
        [current.id]: { ...current, ...patch },
      },
    });
  };

  const resetCurrent = () => {
    const def = DEFAULT_BRAND_ASSETS.items[current.id];
    if (!def) return;
    updateCurrent({ ...def });
    setUploadNotice("הנכס אופס לברירת המחדל הרשמית של המותג. לחץ על 'שמור וסנכרן לכל האתר' להחלה.");
  };

  const resetAll = () => {
    onChange({
      updatedAt: new Date().toISOString(),
      items: { ...DEFAULT_BRAND_ASSETS.items },
    });
    setUploadNotice("כל 14 נכסי המותג אופסו לברירת המחדל. לחץ על 'שמור וסנכרן לכל האתר'.");
  };

  const handleLocalImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxW = 1400;
        const scale = img.width > maxW ? maxW / img.width : 1;
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const optimizedDataUrl = canvas.toDataURL("image/jpeg", 0.84);
          updateCurrent({ url: optimizedDataUrl });
          setUploadNotice(`התמונה "${file.name}" עברה אופטימיזציה (Web/JPEG) ומוכנה לסנכרון לענן!`);
        }
      };
      if (typeof reader.result === "string") img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="mt-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <div>
          <div className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-sky-400" />
            סטודיו ניהול וסנכרון נכסי המותג (ללא עריכת קוד)
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            בחר עמוד או כרטיס, החלף תמונה בלחיצת כפתור מתוך גלריית המותג או העלה קובץ, וסנכרן ישירות ל-Supabase.
          </p>
        </div>
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-bold text-slate-300 hover:border-slate-500 hover:text-white transition"
        >
          <RotateCcw className="h-3.5 w-3.5" /> איפוס כל הנכסים לברירת מחדל
        </button>
      </div>

      {uploadNotice && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-medium text-emerald-300 flex items-center gap-2">
          <Check className="h-4 w-4 shrink-0" />
          <span>{uploadNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 space-y-2 max-h-[520px] overflow-y-auto pr-1">
          {assetList.map((item) => {
            const isSelected = item.id === current.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  setUploadNotice(null);
                }}
                className={`w-full text-right rounded-2xl border p-3 transition flex items-center gap-3 ${
                  isSelected
                    ? "border-indigo-500 bg-indigo-950/30 shadow-md"
                    : "border-slate-800 bg-slate-900/50 hover:border-slate-700"
                }`}
              >
                <img
                  src={item.url}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = item.fallbackUrl;
                  }}
                  alt={item.title}
                  className="h-12 w-20 rounded-xl object-cover border border-slate-700/80 shrink-0 bg-slate-950"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-white truncate">{item.title}</div>
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">{item.locationLabel}</div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold text-indigo-400">עריכת נכס נבחר</span>
              <h4 className="text-sm font-extrabold text-white">{current.title}</h4>
            </div>
            <button
              type="button"
              onClick={resetCurrent}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] font-bold text-slate-300 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" /> שחזר נכס זה
            </button>
          </div>

          <div className="relative h-44 sm:h-52 w-full rounded-2xl overflow-hidden border border-slate-700 bg-slate-950">
            <img
              src={current.url}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = current.fallbackUrl;
              }}
              alt={current.title}
              className={`h-full w-full object-cover ${current.position} transition-all duration-300`}
            />
            <div
              className="absolute inset-0 bg-gradient-to-l from-[#070B14] via-[#070B14]/70 to-transparent"
              style={{ opacity: current.overlayOpacity / 100 }}
            />
            <div className="absolute inset-0 p-5 flex flex-col justify-center">
              <span className="text-[11px] font-bold text-sky-300">תצוגה מקדימה RTL</span>
              <div className="text-base font-extrabold text-white mt-1">{current.locationLabel}</div>
              <div className="text-xs text-slate-300 mt-0.5">כך הנכס ייראה למשתמשים באתר החי</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                בחירה מהירה מגלריית המותג (14 נכסים)
              </label>
              <select
                value={STUDIO_PRESET_GALLERY.some((g) => g.url === current.url) ? current.url : ""}
                onChange={(e) => {
                  if (e.target.value) updateCurrent({ url: e.target.value });
                }}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="">-- תמונה מותאמת אישית / URL --</option>
                {STUDIO_PRESET_GALLERY.map((preset) => (
                  <option key={preset.url} value={preset.url}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                העלאת תמונה מהמחשב (אופטימיזציה אוטומטית)
              </label>
              <label className="flex items-center justify-center gap-2 w-full rounded-xl border border-dashed border-indigo-500/50 bg-indigo-950/20 hover:bg-indigo-950/40 px-3 py-2 text-xs font-bold text-indigo-300 cursor-pointer transition">
                <Upload className="h-3.5 w-3.5" />
                <span>בחר קובץ תמונה (JPG / PNG / WebP)</span>
                <input type="file" accept="image/*" onChange={handleLocalImageUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-1">
              <label className="block text-[11px] font-bold text-slate-300 mb-1">נתיב קובץ או קישור HTTPS</label>
              <input
                type="text"
                dir="ltr"
                value={current.url.startsWith("data:") ? "[תמונה שהועלתה מקומית ומוכנה לסנכרון]" : current.url}
                onChange={(e) => updateCurrent({ url: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">מיקוד תמונה</label>
              <select
                value={current.position}
                onChange={(e) => updateCurrent({ position: e.target.value as AssetPosition })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="object-left">שמאל (מומלץ ל-RTL)</option>
                <option value="object-center">מרכז</option>
                <option value="object-right">ימין</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1 flex items-center gap-1">
                <SlidersHorizontal className="h-3 w-3 text-indigo-400" />
                הצללת קריאות ({current.overlayOpacity}%)
              </label>
              <input
                type="range"
                min={0}
                max={95}
                step={5}
                value={current.overlayOpacity}
                onChange={(e) => updateCurrent({ overlayOpacity: Number(e.target.value) })}
                className="w-full accent-indigo-500 mt-1.5"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}