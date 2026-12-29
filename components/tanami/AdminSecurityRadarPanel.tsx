"use client";

import React, { useState } from "react";
import { ShieldCheck, RefreshCw, Shuffle, ExternalLink, CheckCircle2, AlertTriangle, Globe } from "lucide-react";
import { playSensoryCue } from "@/lib/tanami/sensory-engine";
import type { SecurityInspectReport } from "@/app/api/security/inspect/route";

const BRAND_ROUTES_TO_AUDIT = [
  { label: "דף הבית הראשי", url: "https://www.tanami360.com" },
  { label: "אולר הכלים החינמיים", url: "https://tanami360.com" },
  { label: "SmartForm AI — טפסים וחתימה", url: "https://tanami360.com" },
  { label: "ProofCraft OS — כספת מוצפנת", url: "https://tanami360.com" },
  { label: "כספות קריפטו Web3", url: "https://tanami360.com" },
  { label: "מחולל מסרים ומסמכים", url: "https://tanami360.com" },
  { label: "60 שניות פנאי (Arcade)", url: "https://tanami360.com" },
  { label: "רדאר אבטחה חי", url: "https://tanami360.com" },
  { label: "אזור אישי (Dashboard)", url: "https://tanami360.com" },
  { label: "מסלולים ותמחור", url: "https://tanami360.com" },
];

export default function AdminSecurityRadarPanel({ onSyncAudit }: { onSyncAudit?: (summary: { lastGrade: string; auditedCount: number; auditedAt: string }) => void }) {
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState<{ label: string; report: SecurityInspectReport }[]>([]);
  const [activeTarget, setActiveTarget] = useState<string | null>(null);

  const scanSingle = async (item: { label: string; url: string }) => {
    setScanning(true);
    setActiveTarget(item.label);
    playSensoryCue("start");
    try {
      const res = await fetch("/api/security/inspect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: item.url }),
      });
      const data = await res.json();
      if (data?.report) {
        setResults((prev) => {
          const filtered = prev.filter((p) => p.report.targetUrl !== item.url);
          const next = [{ label: item.label, report: data.report }, ...filtered];
          onSyncAudit?.({ lastGrade: data.report.grade, auditedCount: next.length, auditedAt: new Date().toISOString() });
          return next;
        });
        playSensoryCue("success");
      }
    } catch {
      playSensoryCue("error");
    } finally {
      setScanning(false);
      setActiveTarget(null);
    }
  };

  const scanRandomRoute = () => {
    const randomItem = BRAND_ROUTES_TO_AUDIT[Math.floor(Math.random() * BRAND_ROUTES_TO_AUDIT.length)];
    scanSingle(randomItem);
  };

  const scanAllBrandRoutes = async () => {
    setScanning(true);
    playSensoryCue("start");
    const batch: { label: string; report: SecurityInspectReport }[] = [];
    for (const item of BRAND_ROUTES_TO_AUDIT) {
      setActiveTarget(item.label);
      try {
        const res = await fetch("/api/security/inspect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: item.url }),
        });
        const data = await res.json();
        if (data?.report) batch.push({ label: item.label, report: data.report });
      } catch {}
    }
    setResults(batch);
    setActiveTarget(null);
    setScanning(false);
    playSensoryCue("success");
    if (batch.length > 0) {
      onSyncAudit?.({ lastGrade: batch[0].report.grade, auditedCount: batch.length, auditedAt: new Date().toISOString() });
    }
  };

  return (
    <div className="mt-6 rounded-2xl border border-emerald-500/30 bg-slate-900/70 p-5 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white">מרכז בקרת אבטחה ואימות A+ של Tanami360</h3>
            <p className="text-xs text-slate-400">סריקת אבטחה אוטומטית או אקראית לכל דפי המותג + אימות חיצוני</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" disabled={scanning} onClick={scanRandomRoute} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 text-xs font-bold transition disabled:opacity-50">
            <Shuffle className="w-3.5 h-3.5" />
            <span>בדיקה אקראית של דף</span>
          </button>
          <button type="button" disabled={scanning} onClick={scanAllBrandRoutes} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold transition disabled:opacity-50">
            <RefreshCw className={`w-3.5 h-3.5 ${scanning ? "animate-spin" : ""}`} />
            <span>{scanning ? `סורק: ${activeTarget}...` : "סרוק את כל 10 דפי הליבה"}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80 text-xs">
        <span className="text-slate-400 font-semibold">כלי אימות חיצוניים רשמיים:</span>
        <a href="https://securityheaders.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-emerald-500/40 text-emerald-300 transition">
          <span>SecurityHeaders (ציון A+)</span>
          <ExternalLink className="w-3 h-3" />
        </a>
        <a href="https://mozilla.org" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-sky-500/40 text-sky-300 transition">
          <span>MDN HTTP Observatory</span>
          <ExternalLink className="w-3 h-3" />
        </a>
        <a href="https://ssllabs.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-indigo-500/40 text-indigo-300 transition">
          <span>Qualys SSL Labs</span>
          <ExternalLink className="w-3 h-3" />
        </a>
        <a href="/tools/security-radar" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-500/15 border border-sky-500/30 text-sky-300 font-bold transition">
          <Globe className="w-3 h-3" />
          <span>פתח סורק משתמשים ציבורי</span>
        </a>
      </div>

      {results.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-2">
          {results.map(({ label, report }) => (
            <div key={report.targetUrl} className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/90 px-3.5 py-2.5">
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">{label}</div>
                <div dir="ltr" className="text-[11px] font-mono text-slate-400 truncate text-right">{report.finalUrl}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[11px] text-slate-400">{report.responseTimeMs}ms</span>
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-black ${report.grade.startsWith("A") ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-amber-500/20 text-amber-300 border border-amber-500/30"}`}>
                  {report.grade.startsWith("A") ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                  {report.grade} ({report.score}%)
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}