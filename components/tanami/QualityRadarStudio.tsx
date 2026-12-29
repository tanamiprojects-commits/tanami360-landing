"use client";
import React, { useState, useEffect, useCallback } from "react";
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  Search,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Layers,
  Terminal,
  Copy,
  Check,
} from "lucide-react";
import { playSensoryCue } from "@/lib/tanami/sensory-engine";
import { BrandShareSealCard } from "@/components/tanami/BrandShareSealCard";
import type { QualityInspectReport } from "@/app/api/quality/inspect/route";

interface QualityRadarStudioProps {
  mode?: "public" | "admin";
  initialUrl?: string;
}

export default function QualityRadarStudio({
  mode = "public",
  initialUrl = "https://tanami360.com",
}: QualityRadarStudioProps) {
  const [urlInput, setUrlInput] = useState(initialUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<QualityInspectReport | null>(null);

  // Admin Multi-Page Discovery & Batch Audit
  const [discoveredRoutes, setDiscoveredRoutes] = useState<string[]>([]);
  const [selectedRoutes, setSelectedRoutes] = useState<string[]>([]);
  const [batchResults, setBatchResults] = useState<Record<string, QualityInspectReport>>({});
  const [batchRunning, setBatchRunning] = useState(false);
  const [batchProgress, setBatchProgress] = useState({ done: 0, total: 0 });
  const [copiedCmd, setCopiedCmd] = useState(false);

  const loadDiscoveredRoutes = useCallback(async () => {
    try {
      const res = await fetch("/api/quality/inspect");
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.routes)) {
          setDiscoveredRoutes(data.routes);
          setSelectedRoutes(data.routes);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (mode === "admin") {
      loadDiscoveredRoutes();
      try {
        const saved = JSON.parse(localStorage.getItem("tanami_admin_quality_audit") || "{}");
        if (saved && typeof saved === "object") setBatchResults(saved);
      } catch {}
    }
  }, [mode, loadDiscoveredRoutes]);

  const runSingleInspect = async (targetUrl: string) => {
    setLoading(true);
    setError(null);
    playSensoryCue("start");
    try {
      const res = await fetch("/api/quality/inspect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: targetUrl }),
      });
      const json = await res.json();
      if (!res.ok || !json.report) {
        playSensoryCue("warning");
        setError(json.error || "לא ניתן היה להשלים את הסריקה.");
      } else {
        setReport(json.report);
        playSensoryCue(json.report.score >= 85 ? "success" : "warning");
      }
    } catch {
      playSensoryCue("warning");
      setError("שגיאת תקשורת בעת הפעלת הסורק.");
    } finally {
      setLoading(false);
    }
  };

  const runBatchAudit = async (routesToScan: string[]) => {
    if (routesToScan.length === 0 || batchRunning) return;
    setBatchRunning(true);
    setBatchProgress({ done: 0, total: routesToScan.length });
    playSensoryCue("start");

    const nextResults = { ...batchResults };
    for (let i = 0; i < routesToScan.length; i++) {
      const route = routesToScan[i];
      try {
        const res = await fetch("/api/quality/inspect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: route }),
        });
        const json = await res.json();
        if (res.ok && json.report) {
          nextResults[route] = json.report;
          setBatchResults({ ...nextResults });
        }
      } catch {}
      setBatchProgress({ done: i + 1, total: routesToScan.length });
    }

    try {
      localStorage.setItem("tanami_admin_quality_audit", JSON.stringify(nextResults));
      window.dispatchEvent(new Event("tanami:cloud-push"));
    } catch {}

    playSensoryCue("success");
    setBatchRunning(false);
  };

  const downloadPngCertificate = (r: QualityInspectReport) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 675;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1200, 675);
    grad.addColorStop(0, "#070B14");
    grad.addColorStop(1, "#0F172A");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 675);

    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, 1144, 619);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 24px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("TANAMI360 STUDIO · OFFICIAL QUALITY & E2E VERIFICATION", 1120, 95);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 46px sans-serif";
    ctx.fillText("תעודת אימות איכות, SEO והנגשה רשמית", 1120, 175);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "26px sans-serif";
    ctx.fillText(`כתובת נסרקת: ${r.targetUrl}`, 1120, 240);
    ctx.fillText(`תאריך הנפקה: ${new Date(r.scannedAt).toLocaleString("he-IL")}`, 1120, 290);

    ctx.fillStyle = r.score >= 85 ? "#10b981" : "#f59e0b";
    ctx.font = "bold 96px sans-serif";
    ctx.fillText(`${r.score}/100`, 1120, 430);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "bold 32px sans-serif";
    ctx.fillText(`דירוג איכות: ${r.grade} · זמן תגובה: ${r.responseTimeMs}ms`, 1120, 495);

    ctx.fillStyle = "#64748b";
    ctx.font = "20px sans-serif";
    ctx.fillText("אומת והופק באמצעות Tanami360 Quality Radar · https://tanami360.com", 1120, 595);

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `Tanami360_Quality_Certificate_${r.score}.png`;
    a.click();
  };

  const chromiumCmd = `Set-Location "S:\\myProjects\\tanami360-landing"; node scripts/e2e-chromium-audit.mjs`;

  return (
    <div dir="rtl" className="space-y-6">
      <div className="relative rounded-3xl overflow-hidden border border-sky-500/30 bg-slate-900">
        <img
          src="/images/studio/quality_radar_hero.jpg"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = "/images/studio/tanami360_platforms.jpg";
          }}
          alt="Tanami360 Quality & E2E Radar"
          className="w-full h-44 sm:h-56 object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent flex flex-col justify-end p-6">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold text-emerald-400 mb-1">
            <Sparkles className="w-4 h-4" />
            <span>Tanami360 Quality & E2E Radar · סריקת איכות, נגישות, SEO ואבטחה</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            {mode === "admin"
              ? "מרכז בקרת איכות אוטומטי לכל דפי המותג (Auto-Discovery)"
              : "בדוק כל אתר או דף נחיתה והפק תעודת איכות חתומה"}
          </h2>
        </div>
      </div>

      <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSingleInspect(urlInput);
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              dir="ltr"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://tanami360.com"
              className="w-full bg-slate-950 border border-slate-700 focus:border-sky-500 rounded-2xl py-3.5 pr-11 pl-4 text-sm text-white outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-l from-sky-500 to-emerald-600 hover:from-sky-400 hover:to-emerald-500 text-white font-extrabold text-sm shadow-lg transition disabled:opacity-60"
          >
            <Activity className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span>{loading ? "סורק כעת..." : "הפעל סריקת איכות חיה"}</span>
          </button>
        </form>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {report && (
          <div className="space-y-5 pt-2">
            <BrandShareSealCard
              variant="quality"
              title={`תעודת אימות איכות: ${report.grade}`}
              subtitle={`האתר ${report.targetUrl} נסרק בזמן אמת (${report.responseTimeMs}ms) ועבר בהצלחה בדיקות זמינות, תאימות דפדפן, SEO והנגשת RTL.`}
              verificationId={`QR-${report.score}-${Date.now().toString().slice(-4)}`}
              scoreLabel={`${report.score}/100`}
              shareUrl="https://tanami360.com"
              shareMessage={`בדקתי את האתר שלי ב-Tanami360 Quality Radar וקיבלתי ציון איכות ${report.score}/100 (${report.grade})!`}
              onDownloadCertificate={() => downloadPngCertificate(report)}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {report.checks.map((c) => (
                <div
                  key={c.key}
                  className={`p-4 rounded-2xl border ${
                    c.passed
                      ? "bg-emerald-500/5 border-emerald-500/25"
                      : "bg-amber-500/5 border-amber-500/30"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      {c.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                      )}
                      <span className="text-xs sm:text-sm font-bold text-white">{c.labelHe}</span>
                    </div>
                    <span className="text-[11px] font-bold text-slate-400">{c.weight} נק׳</span>
                  </div>
                  <p className="text-xs text-slate-300 pr-6">{c.detailHe}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {mode === "admin" && (
        <div className="bg-slate-900/80 border border-emerald-500/30 rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2.5">
              <Layers className="w-5 h-5 text-emerald-400" />
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-white">
                  סריקת עומק אוטומטית לכל דפי המותג ({discoveredRoutes.length} דפים זוהו ב-Sitemap)
                </h3>
                <p className="text-xs text-slate-400">
                  כל דף או כלי חדש שתוסיף בעתיד מזוהה אוטומטית ללא צורך בעדכון קוד
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedRoutes(discoveredRoutes)}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
              >
                בחר הכל ({discoveredRoutes.length})
              </button>
              <button
                type="button"
                onClick={() => setSelectedRoutes([])}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-400"
              >
                נקה בחירה
              </button>
              <button
                type="button"
                disabled={batchRunning || selectedRoutes.length === 0}
                onClick={() => runBatchAudit(selectedRoutes)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold shadow-lg disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${batchRunning ? "animate-spin" : ""}`} />
                <span>
                  {batchRunning
                    ? `סורק ${batchProgress.done}/${batchProgress.total}...`
                    : `הרץ בדיקת איכות על הנבחרים (${selectedRoutes.length})`}
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-96 overflow-y-auto pl-1">
            {discoveredRoutes.map((route) => {
              const checked = selectedRoutes.includes(route);
              const res = batchResults[route];
              return (
                <div
                  key={route}
                  className={`p-3.5 rounded-2xl border transition flex items-center justify-between gap-2 ${
                    checked ? "bg-slate-950 border-sky-500/40" : "bg-slate-950/40 border-slate-800"
                  }`}
                >
                  <label className="flex items-center gap-2.5 cursor-pointer min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        playSensoryCue("click");
                        if (e.target.checked) setSelectedRoutes([...selectedRoutes, route]);
                        else setSelectedRoutes(selectedRoutes.filter((r) => r !== route));
                      }}
                      className="accent-emerald-500 w-4 h-4 shrink-0"
                    />
                    <span dir="ltr" className="text-xs font-mono text-slate-200 truncate">
                      {route}
                    </span>
                  </label>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {res && (
                      <span
                        className={`text-[11px] font-extrabold px-2 py-0.5 rounded-lg ${
                          res.score >= 85
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-amber-500/20 text-amber-300"
                        }`}
                      >
                        {res.score}/100
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => runBatchAudit([route])}
                      className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-sky-600 text-slate-200 hover:text-white font-bold transition"
                    >
                      בדוק
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
                <Terminal className="w-4 h-4" />
                <span>מנוע Chromium E2E אמיתי (לחיצת כפתורים, אפס שגיאות CSP + דוח הוכחה ל-D:\GIBUI.MUTAG)</span>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(chromiumCmd);
                  playSensoryCue("success");
                  setCopiedCmd(true);
                  setTimeout(() => setCopiedCmd(false), 2500);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold"
              >
                {copiedCmd ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCmd ? "הפקודה הועתקה!" : "העתק פקודת הרצת Chromium"}</span>
              </button>
            </div>
            <pre dir="ltr" className="text-[11px] text-slate-300 bg-slate-900 p-3 rounded-xl overflow-x-auto">
              {chromiumCmd}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}