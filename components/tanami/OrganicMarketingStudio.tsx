"use client";
import React, { useState, useEffect } from "react";
import { Megaphone, Copy, Check, Plus, Trash2, Share2 } from "lucide-react";
import { MARKETING_PRODUCTS, MARKETING_ANGLES } from "@/lib/tanami/marketing-templates";
import { TANAMI_BRAND } from "@/lib/tanami/brand-config";

export interface MarketingLog {
  id: string;
  productName: string;
  channel: string;
  utmLink: string;
  date: string;
  notes: string;
}

export function OrganicMarketingStudio() {
  const [prodId, setProdId] = useState(MARKETING_PRODUCTS[0].id);
  const [angleId, setAngleId] = useState(MARKETING_ANGLES[0].id);
  const [channel, setChannel] = useState("LinkedIn / פייסבוק");
  const [copied, setCopied] = useState(false);
  const [logs, setLogs] = useState<MarketingLog[]>([]);
  const [logNote, setLogNote] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("tanami_admin_mkt_logs");
      if (saved) setLogs(JSON.parse(saved));
    } catch {}
  }, []);

  const product = MARKETING_PRODUCTS.find((p) => p.id === prodId) || MARKETING_PRODUCTS[0];
  const angle = MARKETING_ANGLES.find((a) => a.id === angleId) || MARKETING_ANGLES[0];
  const utmSlug = channel.includes("וואטסאפ") ? "whatsapp" : channel.includes("LinkedIn") ? "linkedin" : "organic";
  const fullUrl = `${TANAMI_BRAND.domain}${product.path}?utm_source=${utmSlug}&utm_medium=organic&utm_campaign=${product.id}`;

  const composedPost = `${angle.hook}\n\n${angle.body}\n\n✨ ${product.name}\n${angle.cta}\n${fullUrl}`;

  const copyPost = async () => {
    await navigator.clipboard.writeText(composedPost);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const recordCampaign = () => {
    const entry: MarketingLog = {
      id: String(Date.now()),
      productName: product.name,
      channel,
      utmLink: fullUrl,
      date: new Date().toLocaleDateString("he-IL"),
      notes: logNote || "פורסם והופץ אורגנית",
    };
    const next = [entry, ...logs];
    setLogs(next);
    localStorage.setItem("tanami_admin_mkt_logs", JSON.stringify(next));
    setLogNote("");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Mixer Panel */}
      <div className="lg:col-span-7 bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/30 border border-amber-500/30 rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2 text-amber-300 font-bold text-lg">
          <Megaphone className="w-5 h-5" />
          <h2>מערבל תכנים חכם לשיווק אורגני (Tanami360)</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">1. בחר מוצר / כלי לקידום</label>
            <select value={prodId} onChange={(e) => setProdId(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white">
              {MARKETING_PRODUCTS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">2. בחר ערוץ הפצה</label>
            <select value={channel} onChange={(e) => setChannel(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white">
              <option value="LinkedIn / פייסבוק">LinkedIn / פייסבוק מקצועי</option>
              <option value="קבוצות וואטסאפ / טלגרם">קבוצות וואטסאפ / טלגרם</option>
              <option value="סטורי / רילס / טיקטוק">סטורי / רילס / טיקטוק</option>
              <option value="דיוור ישיר ללקוחות">דיוור ישיר ללקוחות</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1.5">3. בחר זווית פסיכולוגית ושיווקית</label>
          <select value={angleId} onChange={(e) => setAngleId(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white">
            {MARKETING_ANGLES.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-xs text-amber-300 font-semibold mb-1.5">תצוגה מקדימה מוכנה להעתקה (כולל קישור מעקב UTM):</label>
          <textarea readOnly rows={7} value={composedPost} className="w-full bg-slate-950/90 border border-amber-500/30 rounded-xl p-4 text-sm text-slate-100 leading-relaxed" />
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={copyPost} className="flex-1 py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm inline-flex items-center justify-center gap-2 transition">
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? "הטקסט הועתק ללוח!" : "העתק פוסט מוכן להפצה"}</span>
          </button>
          <a href={`https://wa.me{encodeURIComponent(composedPost)}`} target="_blank" rel="noopener noreferrer" className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm inline-flex items-center justify-center gap-2">
            <Share2 className="w-4 h-4" /> שתף בוואטסאפ
          </a>
        </div>
      </div>

      {/* Campaign Log Tracker */}
      <div className="lg:col-span-5 bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-base font-bold text-white">יומן מעקב פעולות שיווק אורגני ({logs.length})</h3>
        <div className="flex gap-2">
          <input value={logNote} onChange={(e) => setLogNote(e.target.value)} placeholder="איפה פרסמת? (למשל: קבוצת יזמים)" className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm" />
          <button type="button" onClick={recordCampaign} className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs inline-flex items-center gap-1">
            <Plus className="w-4 h-4" /> תעד פרסום
          </button>
        </div>

        <div className="space-y-2.5 max-h-96 overflow-y-auto">
          {logs.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">עדיין לא תועדו פרסומים. העתק פוסט ותעד כאן למעקב מלא.</p>
          ) : logs.map((l) => (
            <div key={l.id} className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex items-start justify-between gap-2 text-xs">
              <div>
                <div className="font-bold text-amber-300">{l.productName}</div>
                <div className="text-slate-400">{l.channel} • {l.date}</div>
                <div className="text-slate-300 mt-1">{l.notes}</div>
              </div>
              <button onClick={() => { const n = logs.filter((x) => x.id !== l.id); setLogs(n); localStorage.setItem("tanami_admin_mkt_logs", JSON.stringify(n)); }} className="text-slate-500 hover:text-red-400 p-1">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}