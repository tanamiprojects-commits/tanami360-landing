"use client";

import React, { useEffect, useState } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  Search,
  Sparkles,
  Download,
  Share2,
  CheckCircle2,
  XCircle,
  Globe,
  Lock,
  Cpu,
  Eye,
  RefreshCw,
} from "lucide-react";
import { playSensoryCue } from "@/lib/tanami/sensory-engine";
import { BrandShareSealCard } from "@/components/tanami/BrandShareSealCard";
import type { SecurityInspectReport } from "@/app/api/security/inspect/route";

export type ScanModeId = "full-shield" | "xss-injection" | "privacy-ssl" | "api-cors";

const SCAN_MODES: { id: ScanModeId; title: string; subtitle: string; icon: React.ReactNode; filterKeys?: string[] }[] = [
  {
    id: "full-shield",
    title: "סריקת מגן מלאה (A+)",
    subtitle: "בדיקה מקיפה של כל 7 שכבות ההגנה, הצפנה ופרטיות",
    icon: <ShieldCheck className="w-4 h-4 text-emerald-400" />,
  },
  {
    id: "xss-injection",
    title: "חסינות מפני פריצות והזרקות",
    subtitle: "בדיקת CSP, הגנת Clickjacking וחסימת קבצים מתחזים",
    icon: <Lock className="w-4 h-4 text-sky-400" />,
    filterKeys: ["Content-Security-Policy", "X-Frame-Options", "X-Content-Type-Options"],
  },
  {
    id: "privacy-ssl",
    title: "פרטיות והצפנת תעבורה",
    subtitle: "בדיקת HSTS, פרטיות ניווט וחסימת מצלמה/מיקרופון",
    icon: <Eye className="w-4 h-4 text-amber-400" />,
    filterKeys: ["Strict-Transport-Security", "Referrer-Policy", "Permissions-Policy"],
  },
  {
    id: "api-cors",
    title: "בקרת שיתוף מידע (CORS)",
    subtitle: "אימות נעילת גישת שרתים חיצוניים לנתונים רגישים",
    icon: <Cpu className="w-4 h-4 text-indigo-400" />,
    filterKeys: ["CORS-Policy", "Content-Security-Policy"],
  },
];

const QUICK_PRESETS = [
  { label: "Tanami360 Studio (ראשי)", url: "https://www.tanami360.com" },
  { label: "SmartForm AI (טפסים)", url: "https://tanami360.com" },
  { label: "ProofCraft OS (כספת)", url: "https://tanami360.com" },
  { label: "כספות קריפטו Web3", url: "https://tanami360.com" },
];

export default function SecurityRadarStudio({ initialUrl = "https://www.tanami360.com", compact = false }: { initialUrl?: string; compact?: boolean }) {
  const [targetUrl, setTargetUrl] = useState(initialUrl);
  const [scanMode, setScanMode] = useState<ScanModeId>("full-shield");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<SecurityInspectReport | null>(null);
  const [copiedCert, setCopiedCert] = useState(false);

  const runInspection = async (urlToScan?: string) => {
    const finalTarget = (urlToScan ?? targetUrl).trim();
    if (!finalTarget) {
      playSensoryCue("error");
      setError("נא להזין כתובת אתר לסריקה.");
      return;
    }

    setLoading(true);
    setError(null);
    playSensoryCue("start");

    try {
      const res = await fetch("/api/security/inspect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: finalTarget }),
      });
      const data = await res.json();
      if (!res.ok || !data?.report) {
        playSensoryCue("error");
        setError(data?.error || "הסריקה נכשלה. בדוק את הכתובת ונסה שוב.");
        setReport(null);
      } else {
        setReport(data.report);
        playSensoryCue("success");
      }
    } catch {
      playSensoryCue("error");
      setError("שגיאת תקשורת מול מנוע הסריקה.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runInspection(initialUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialUrl]);

  const downloadCertificatePng = () => {
    if (!report) return;
    playSensoryCue("success");

    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 675;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1200, 675);
    grad.addColorStop(0, "#020617");
    grad.addColorStop(0.5, "#0f172a");
    grad.addColorStop(1, "#082f49");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 675);

    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, 1144, 619);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("TANAMI360 STUDIO // LIVE SECURITY CERTIFICATE", 68, 86);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 34px sans-serif";
    ctx.fillText(report.finalUrl.slice(0, 56), 68, 148);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "20px sans-serif";
    ctx.fillText(`Verified UTC: ${new Date(report.scannedAt).toUTCString()}  |  Score: ${report.score}/100`, 68, 190);

    const badgeColor = report.grade.startsWith("A") ? "#10b981" : report.grade === "B" ? "#38bdf8" : "#f59e0b";
    ctx.fillStyle = badgeColor;
    ctx.beginPath();
    ctx.roundRect(920, 72, 200, 200, 28);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 92px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(report.grade, 1020, 202);
    ctx.textAlign = "left";

    let y = 265;
    report.checks.forEach((chk) => {
      ctx.fillStyle = chk.passed ? "#10b981" : "#f43f5e";
      ctx.font = "bold 22px sans-serif";
      ctx.fillText(chk.passed ? "✓" : "✕", 68, y);

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 21px sans-serif";
      ctx.fillText(chk.key, 104, y);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "18px sans-serif";
      ctx.fillText(chk.passed ? "VERIFIED ACTIVE" : "MISSING / UNPROTECTED", 470, y);
      y += 46;
    });

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("Powered by Tanami360 Security Radar — https://www.tanami360.com", 68, 616);

    const link = document.createElement("a");
    link.download = `Tanami360_Security_Report_${report.grade}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const shareCertificateSummary = () => {
    if (!report) return;
    playSensoryCue("click");
    const passedCount = report.checks.filter((c) => c.passed).length;
    const text = `דוח אבטחת מידע חי מבית Tanami360 Security Radar:\nאתר: ${report.finalUrl}\nציון אבטחה: ${report.grade} (${report.score}/100)\nשכבות הגנה מאומתות: ${passedCount}/${report.checks.length}\nלבדיקה חינמית של כל אתר ברשת: https://tanami360.com`;
    navigator.clipboard.writeText(text);
    setCopiedCert(true);
    setTimeout(() => setCopiedCert(false), 2400);
  };

  const activeModeObj = SCAN_MODES.find((m) => m.id === scanMode) || SCAN_MODES[0];
  const visibleChecks = report
    ? activeModeObj.filterKeys
      ? report.checks.filter((c) => activeModeObj.filterKeys!.includes(c.key))
      : report.checks
    : [];

  return (
    <div dir="rtl" className="space-y-6">
      <div className="rounded-3xl border border-sky-500/30 bg-gradient-to-b from-slate-900/95 to-slate-950 p-5 sm:p-7 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-400 mb-1">
              <Sparkles className="w-4 h-4" />
              <span>מנוע סריקה חי בזמן אמת — ללא ידע טכני</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">בדוק את חוסן האבטחה של כל אתר או עמוד ברשת</h2>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runInspection();
          }}
          className="flex flex-col sm:flex-row gap-3 mb-4"
        >
          <div className="relative flex-1">
            <Globe className="w-5 h-5 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              dir="ltr"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="https://www.tanami360.com או כל כתובת אתר אחרת..."
              className="w-full rounded-2xl border border-slate-700 bg-slate-950/90 pr-11 pl-4 py-3.5 text-sm sm:text-base text-white font-mono focus:border-sky-500 focus:outline-none transition"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-l from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-extrabold text-sm sm:text-base shadow-lg shadow-sky-950/50 transition disabled:opacity-60"
          >
            {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
            <span>{loading ? "סורק שכבות הגנה..." : "סרוק אבטחה עכשיו"}</span>
          </button>
        </form>

        {!compact && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="text-xs text-slate-400 font-semibold">בדיקה מהירה במותג:</span>
            {QUICK_PRESETS.map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() => {
                  setTargetUrl(preset.url);
                  runInspection(preset.url);
                }}
                className={`text-xs px-3 py-1.5 rounded-xl border transition ${
                  targetUrl === preset.url
                    ? "border-sky-500 bg-sky-500/20 text-sky-300 font-bold"
                    : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SCAN_MODES.map((mode) => {
            const active = scanMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  playSensoryCue("click");
                  setScanMode(mode.id);
                }}
                className={`text-right p-3.5 rounded-2xl border transition flex flex-col gap-1.5 ${
                  active
                    ? "border-sky-500/70 bg-sky-500/15 shadow-md shadow-sky-950/40"
                    : "border-slate-800/90 bg-slate-900/50 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm text-white">
                  {mode.icon}
                  <span>{mode.title}</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{mode.subtitle}</p>
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-950/30 p-4 flex items-center gap-3 text-rose-200 text-sm">
          <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {report && (
        <div className="rounded-3xl border border-emerald-500/30 bg-slate-950/90 p-5 sm:p-7 space-y-6 shadow-2xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-slate-800">
            <div className="flex items-center gap-4">
              <div
                className={`w-24 h-24 sm:w-28 sm:h-28 rounded-3xl flex flex-col items-center justify-center shadow-xl border shrink-0 ${
                  report.grade.startsWith("A")
                    ? "bg-gradient-to-b from-emerald-500 to-emerald-700 border-emerald-300/40 text-white"
                    : report.grade === "B"
                      ? "bg-gradient-to-b from-sky-500 to-sky-700 border-sky-300/40 text-white"
                      : "bg-gradient-to-b from-amber-500 to-rose-600 border-amber-300/40 text-white"
                }`}
              >
                <span className="text-4xl sm:text-5xl font-black tracking-tight">{report.grade}</span>
                <span className="text-[11px] font-bold opacity-90">{report.score}/100</span>
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-sky-400">
                    Tanami360 Security Report Summary
                  </span>
                  {report.zeroUploadVerified && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      ✓ מאומת Zero-Upload בדפדפן
                    </span>
                  )}
                </div>
                <div dir="ltr" className="text-base sm:text-lg font-mono font-bold text-white break-all text-right">
                  {report.finalUrl}
                </div>
                <p className="text-xs sm:text-sm text-slate-300">{report.summaryHe}</p>
                <div className="text-[11px] text-slate-400">
                  זמן בדיקה: {new Date(report.scannedAt).toLocaleString("he-IL")} • סטטוס HTTP: {report.statusCode} • זמן תגובה: {report.responseTimeMs}ms
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={downloadCertificatePng}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-extrabold shadow-md transition"
              >
                <Download className="w-4 h-4" />
                <span>הורד תעודת אבטחה (PNG)</span>
              </button>
              <button
                type="button"
                onClick={shareCertificateSummary}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs sm:text-sm font-bold transition"
              >
                <Share2 className="w-4 h-4" />
                <span>{copiedCert ? "הדוח הועתק לשיתוף!" : "העתק דוח לשיתוף"}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {visibleChecks.map((chk) => (
              <div
                key={chk.key}
                className={`rounded-2xl p-4 border transition ${
                  chk.passed
                    ? "border-emerald-500/25 bg-emerald-950/15"
                    : "border-rose-500/30 bg-rose-950/20"
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    {chk.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    )}
                    <div>
                      <div className="text-sm font-extrabold text-white">{chk.labelHe}</div>
                      <div dir="ltr" className="text-[11px] font-mono text-slate-400 text-right">{chk.key}</div>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                      chk.passed ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"
                    }`}
                  >
                    {chk.passed ? "מוגן" : "חסר"}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed mb-2">{chk.plainExplanationHe}</p>
                <div dir="ltr" className="text-[11px] font-mono text-slate-400 bg-slate-950/80 px-2.5 py-1.5 rounded-lg border border-slate-800/80 truncate text-right">
                  {chk.value}
                </div>
              </div>
            ))}
          </div>
          {report.disclaimerHe && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3.5 text-xs text-slate-400 leading-relaxed">
              <strong className="text-slate-200">שקיפות ומתודולוגיית בדיקה:</strong> {report.disclaimerHe}
            </div>
          )}
          <BrandShareSealCard
            variant="quality"
            title={`תעודת אבטחה מאומתת — ציון ${report.grade} (${report.score}/100)`}
            subtitle={`הכתובת ${report.finalUrl} נסרקה ואומתה ברדאר האבטחה של Tanami360 Studio`}
            verificationId={`SEC-${report.grade}-${report.score}-${new Date(report.scannedAt).getTime().toString(36).toUpperCase()}`}
            scoreLabel={`${report.grade} (${report.score}/100)`}
            shareUrl={`https://tanami360.com{encodeURIComponent(report.finalUrl)}`}
            shareMessage={`סרקתי את האתר ${report.finalUrl} ברדאר האבטחה של Tanami360 וקיבלתי ציון ${report.grade} (${report.score}/100)!`}
            onDownloadCertificate={downloadCertificatePng}
          />
        </div>
      )}
    </div>
  );
}