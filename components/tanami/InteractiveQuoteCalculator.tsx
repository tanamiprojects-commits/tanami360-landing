"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calculator, ShieldCheck, ArrowLeft } from "lucide-react";

const PROJECT_TIERS = [
  { id: "landing", label: "דף נחיתה ממיר / אתר תדמית מהיר", base: 1200, days: "3–5 ימי עסקים" },
  { id: "smartform", label: "מערכת טפסים חכמים / אוטומציית PDF מקומית", base: 2500, days: "7–12 ימי עסקים" },
  { id: "backoffice", label: "פלטפורמת AI מלאה / משרד אחורי BackOffice OS", base: 3500, days: "14–21 ימי עסקים" },
];

export default function InteractiveQuoteCalculator() {
  const [selectedId, setSelectedId] = useState("smartform");
  const [addCloudSync, setAddCloudSync] = useState(true);
  const [addCustomDomain, setAddCustomDomain] = useState(true);

  const tier = PROJECT_TIERS.find((t) => t.id === selectedId) || PROJECT_TIERS[0];
  const total = tier.base + (addCloudSync ? 450 : 0) + (addCustomDomain ? 250 : 0);

  return (
    <section className="rounded-3xl border border-emerald-500/30 bg-slate-900/90 p-6 sm:p-8 mt-10 text-right" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="inline-flex items-center gap-2 text-emerald-400 font-extrabold text-sm">
          <Calculator className="w-5 h-5" />
          <span>מחשבון אומדן עלות מהיר לפיתוח מערכת (עוסק פטור • 0% מע״מ)</span>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-xs font-bold text-emerald-300">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>מחיר סופי ללא תוספת מע״מ</span>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
        {PROJECT_TIERS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelectedId(item.id)}
            className={`p-4 rounded-2xl border text-right transition ${
              selectedId === item.id
                ? "border-sky-400 bg-sky-500/15 text-white"
                : "border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700"
            }`}
          >
            <div className="font-extrabold text-sm mb-1">{item.label}</div>
            <div className="text-xs text-slate-400">זמן אספקה משוער: {item.days}</div>
            <div className="text-base font-black text-sky-400 mt-2">החל מ-₪{item.base.toLocaleString()}</div>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-5 mb-6 text-xs sm:text-sm text-slate-200">
        <label className="inline-flex items-center gap-2 cursor-pointer font-bold">
          <input type="checkbox" checked={addCloudSync} onChange={(e) => setAddCloudSync(e.target.checked)} />
          <span>סנכרון ענן מאובטח + הרשאות משתמשים RLS (+₪450)</span>
        </label>
        <label className="inline-flex items-center gap-2 cursor-pointer font-bold">
          <input type="checkbox" checked={addCustomDomain} onChange={(e) => setAddCustomDomain(e.target.checked)} />
          <span>חיבור דומיין אישי, SSL ו-SEO טכני מלא (+₪250)</span>
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-slate-950 border border-slate-800 p-4 sm:p-5">
        <div>
          <div className="text-xs text-slate-400">אומדן השקעה כוללת לפרויקט (פטור ממע״מ):</div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-400">₪{total.toLocaleString()}</div>
        </div>
        <Link
          href="/#studio-services"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs sm:text-sm transition"
        >
          <span>שלח אומדן זה לתיאום אפיון (ללא התחייבות)</span>
          <ArrowLeft className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}