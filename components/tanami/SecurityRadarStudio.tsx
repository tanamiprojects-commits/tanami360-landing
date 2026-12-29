"use client";

import React, { useEffect, useState } from "react";
import {
  ShieldCheck, ShieldAlert, Search, Sparkles, Download, Share2, CheckCircle2, XCircle,
  Globe, Lock, Cpu, Eye, RefreshCw, AlertTriangle, ClipboardPaste, Volume2, VolumeX,
  Sliders, Copy, Check, Terminal, Smartphone, Users,
} from "lucide-react";
import { playSensoryCue } from "@/lib/tanami/sensory-engine";
import { BrandShareSealCard } from "@/components/tanami/BrandShareSealCard";
import type { SecurityInspectReport } from "@/app/api/security/inspect/route";

export type ScanModeId = "full-shield" | "xss-injection" | "privacy-ssl" | "api-cors";
export type ShieldProfileId = "links-anti-scam" | "web3-crypto" | "business-server" | "family-safe";

const SHIELD_PROFILES: {
  id: ShieldProfileId;
  title: string;
  desc: string;
  badge: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "links-anti-scam",
    title: "הגנה מקישורים חשודים ונוכלויות",
    desc: "איתור פישינג, התחזות לבנקים/דואר, קובצי וירוס וקישורי WhatsApp/SMS",
    badge: "מומלץ לכולם",
    icon: <Smartphone className="w-4 h-4 text-sky-400" />,
  },
  {
    id: "web3-crypto",
    title: "מגן ארנקי קריפטו ו-Web3",
    desc: "חסימת Wallet Drainers, התחזות ל-MetaMask/Ledger ובקשות Seed Phrase",
    badge: "Web3 Shield",
    icon: <Lock className="w-4 h-4 text-amber-400" />,
  },
  {
    id: "business-server",
    title: "הקשחת אתר עסקי + קוד תיקון",
    desc: "בדיקת 8 כותרות אבטחה + מחולל קוד מוכן להטמעה ל-Next.js / Nginx / Cloudflare",
    badge: "DevSecOps",
    icon: <Terminal className="w-4 h-4 text-emerald-400" />,
  },
  {
    id: "family-safe",
    title: "מגן משפחה והורים (התרעה מוגברת)",
    desc: "התרעות קוליות וויזואליות ברורות באותיות גדולות נגד עוקצים והורדות מסוכנות",
    badge: "הגנה משפחתית",
    icon: <Users className="w-4 h-4 text-indigo-400" />,
  },
];

const SCAN_MODES: { id: ScanModeId; title: string; subtitle: string; icon: React.ReactNode; filterKeys?: string[] }[] = [
  { id: "full-shield", title: "סריקת מגן מלאה (A+)", subtitle: "כל 8 שכבות ההגנה + מודיעין פישינג חי", icon: <ShieldCheck className="w-4 h-4 text-emerald-400" /> },
  { id: "xss-injection", title: "חסינות מפני פריצות והזרקות", subtitle: "בדיקת CSP, הגנת Clickjacking וחסימת קבצים מתחזים", icon: <Lock className="w-4 h-4 text-sky-400" />, filterKeys: ["Content-Security-Policy", "X-Frame-Options", "X-Content-Type-Options"] },
  { id: "privacy-ssl", title: "פרטיות והצפנת תעבורה", subtitle: "בדיקת HSTS, פרטיות ניווט וחסימת מצלמה/מיקרופון", icon: <Eye className="w-4 h-4 text-amber-400" />, filterKeys: ["Strict-Transport-Security", "Referrer-Policy", "Permissions-Policy"] },
  { id: "api-cors", title: "בקרת שיתוף מידע (CORS)", subtitle: "אימות נעילת גישת שרתים חיצוניים לנתונים רגישים", icon: <Cpu className="w-4 h-4 text-indigo-400" />, filterKeys: ["Access-Control-Allow-Origin", "Content-Security-Policy"] },
];

const QUICK_PRESETS = [
  { label: "Tanami360 Studio (ראשי)", url: "https://tanami360.com" },
  { label: "SmartForm AI (טפסים)", url: "https://tanami360.com" },
  { label: "ProofCraft OS (כספת)", url: "https://tanami360.com" },
  { label: "Google (בדיקת השוואה)", url: "https://google.com" },
];
export default function SecurityRadarStudio({ initialUrl = "https://tanami360.com", compact = false }: { initialUrl?: string; compact?: boolean }) {
  const [targetUrl, setTargetUrl] = useState(initialUrl);
  const [scanMode, setScanMode] = useState<ScanModeId>("full-shield");
  const [shieldProfile, setShieldProfile] = useState<ShieldProfileId>("links-anti-scam");
  const [autoAlertSound, setAutoAlertSound] = useState(true);
  const [strictPhishingGuard, setStrictPhishingGuard] = useState(true);
  const [showSettingsPanel, setShowSettingsPanel] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<SecurityInspectReport | null>(null);
  const [copiedCert, setCopiedCert] = useState(false);
  const [copiedFixKey, setCopiedFixKey] = useState<string | null>(null);
  const [scanHistoryCount, setScanHistoryCount] = useState(0);

  useEffect(() => {
    try {
      const savedProf = localStorage.getItem("tanami_radar_profile") as ShieldProfileId | null;
      const savedSound = localStorage.getItem("tanami_radar_auto_sound");
      const savedStrict = localStorage.getItem("tanami_radar_strict");
      const savedCount = Number(localStorage.getItem("tanami_radar_scan_count") || "0");
      if (savedProf) setShieldProfile(savedProf);
      if (savedSound !== null) setAutoAlertSound(savedSound === "true");
      if (savedStrict !== null) setStrictPhishingGuard(savedStrict === "true");
      if (savedCount > 0) setScanHistoryCount(savedCount);
    } catch {}
  }, []);

  const updateShieldSettings = (nextProfile: ShieldProfileId, nextSound: boolean, nextStrict: boolean) => {
    setShieldProfile(nextProfile);
    setAutoAlertSound(nextSound);
    setStrictPhishingGuard(nextStrict);
    try {
      localStorage.setItem("tanami_radar_profile", nextProfile);
      localStorage.setItem("tanami_radar_auto_sound", String(nextSound));
      localStorage.setItem("tanami_radar_strict", String(nextStrict));
    } catch {}
  };

  const triggerSmartAlert = (level: "safe" | "caution" | "danger", forceManual = false) => {
    if (!autoAlertSound && !forceManual) return;
    if (level === "danger") {
      playSensoryCue("error");
      setTimeout(() => playSensoryCue("error"), 240);
    } else if (level === "caution") {
      playSensoryCue("click");
      setTimeout(() => playSensoryCue("error"), 180);
    } else {
      playSensoryCue("success");
    }
  };

  const syncRadarTelemetry = (rep: SecurityInspectReport, nextCount: number) => {
    fetch("/api/user/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        securityRadarStats: {
          lastScannedUrl: rep.finalUrl,
          lastGrade: rep.grade,
          lastThreatLevel: rep.threatLevel,
          totalScans: nextCount,
          activeProfile: shieldProfile,
          updatedAt: new Date().toISOString(),
        },
      }),
    }).catch(() => {});
  };

  const runInspection = async (urlToScan?: string) => {
    const finalTarget = (urlToScan ?? targetUrl).trim();
    if (!finalTarget) {
      if (autoAlertSound) playSensoryCue("error");
      setError("נא להזין כתובת אתר או להדביק קישור חשוד לסריקה.");
      return;
    }

    setLoading(true);
    setError(null);
    if (autoAlertSound) playSensoryCue("start");

    try {
      const res = await fetch("/api/security/inspect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: finalTarget }),
      });
      const data = await res.json();
      if (!res.ok || !data?.report) {
        if (autoAlertSound) playSensoryCue("error");
        setError(data?.error || "הסריקה נכשלה. בדוק את הכתובת ונסה שוב.");
        setReport(null);
      } else {
        const rep: SecurityInspectReport = data.report;
        setReport(rep);
        const nextCount = scanHistoryCount + 1;
        setScanHistoryCount(nextCount);
        try {
          localStorage.setItem("tanami_radar_scan_count", String(nextCount));
        } catch {}
        triggerSmartAlert(rep.threatLevel, false);
        syncRadarTelemetry(rep, nextCount);
      }
    } catch {
      if (autoAlertSound) playSensoryCue("error");
      setError("שגיאת תקשורת מול מנוע הסריקה.");
    } finally {
      setLoading(false);
    }
  };

  const pasteAndScanClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      const urlMatch = text.match(/https?:\/\/[^\s"'<>]+/i);
      const candidate = urlMatch ? urlMatch[0] : text.trim();
      if (!candidate) {
        setError("לוח ההעתקה ריק. העתק קישור מ-WhatsApp / SMS / מייל ולחץ שוב.");
        return;
      }
      setTargetUrl(candidate);
      runInspection(candidate);
    } catch {
      setError("הדפדפן חסם גישה אוטומטית ללוח. הדבק ידנית (Ctrl+V) בשדה למעלה ולחץ סרוק.");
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

    ctx.strokeStyle = report.threatLevel === "danger" ? "#f43f5e" : "#38bdf8";
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, 1144, 619);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("TANAMI360 SECURITY RADAR // THREAT & HEADER REPORT", 68, 86);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 32px sans-serif";
    ctx.fillText(report.finalUrl.slice(0, 56), 68, 144);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "19px sans-serif";
    ctx.fillText(`Threat Status: ${report.threatLevel.toUpperCase()}  |  Header Score: ${report.score}/100  |  ${new Date(report.scannedAt).toUTCString()}`, 68, 186);

    const badgeColor = report.threatLevel === "danger" ? "#e11d48" : report.grade.startsWith("A") ? "#10b981" : "#38bdf8";
    ctx.fillStyle = badgeColor;
    ctx.beginPath();
    ctx.roundRect(920, 72, 200, 200, 28);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 88px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(report.threatLevel === "danger" ? "!" : report.grade, 1020, 200);
    ctx.textAlign = "left";

    let y = 262;
    report.checks.forEach((chk) => {
      ctx.fillStyle = chk.passed ? "#10b981" : "#f43f5e";
      ctx.font = "bold 21px sans-serif";
      ctx.fillText(chk.passed ? "✓" : "✕", 68, y);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillText(chk.key, 104, y);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "18px sans-serif";
      ctx.fillText(chk.passed ? "VERIFIED ACTIVE" : "MISSING", 470, y);
      y += 45;
    });

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("Powered by Tanami360 Security Radar — https://tanami360.com", 68, 622);

    const link = document.createElement("a");
    link.download = `Tanami360_Security_Report_${report.threatLevel}_${report.grade}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const shareCertificateSummary = () => {
    if (!report) return;
    playSensoryCue("click");
    const passedCount = report.checks.filter((c) => c.passed).length;
    const text = `דוח אבטחה ומניעת הונאות מבית Tanami360 Security Radar:\nכתובת: ${report.finalUrl}\nסטטוס איומים: ${report.threatVerdictTitleHe}\nציון הקשחת שרת: ${report.grade} (${report.score}/100, ${passedCount}/${report.checks.length})\nלבדיקת קישורים חשודים ואתרים בחינם: https://tanami360.com`;
    navigator.clipboard.writeText(text);
    setCopiedCert(true);
    setTimeout(() => setCopiedCert(false), 2400);
  };

  const copyFixHeader = (key: string, snippet?: string) => {
    if (!snippet) return;
    navigator.clipboard.writeText(snippet);
    setCopiedFixKey(key);
    playSensoryCue("click");
    setTimeout(() => setCopiedFixKey(null), 1800);
  };

  const activeModeObj = SCAN_MODES.find((m) => m.id === scanMode) || SCAN_MODES[0];
  const visibleChecks = report
    ? activeModeObj.filterKeys
      ? report.checks.filter((c) => activeModeObj.filterKeys!.includes(c.key))
      : report.checks
    : [];
  const isFamilyMode = shieldProfile === "family-safe";

  return (
    <div dir="rtl" className="space-y-6">
      <div className="rounded-3xl border border-sky-500/30 bg-gradient-to-b from-slate-900/95 to-slate-950 p-5 sm:p-7 shadow-2xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-sky-400 mb-1">
              <Sparkles className="w-4 h-4" />
              <span>מגן אבטחה חי נגד פישינג, וירוסים, הונאות והתחזות</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              בדוק כל קישור חשוד (WhatsApp / SMS / מייל) או אתר לפני לחיצה
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => updateShieldSettings(shieldProfile, !autoAlertSound, strictPhishingGuard)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition ${
                autoAlertSound
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                  : "border-slate-700 bg-slate-900 text-slate-400"
              }`}
            >
              {autoAlertSound ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{autoAlertSound ? "התרעה קולית אוטומטית" : "התרעה שקטה"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playSensoryCue("click");
                setShowSettingsPanel((prev) => !prev);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-extrabold transition ${
                showSettingsPanel
                  ? "border-sky-400 bg-sky-500/20 text-white"
                  : "border-slate-700 bg-slate-900 hover:bg-slate-800 text-sky-300"
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>הגדרות הגנה חכמות</span>
            </button>
          </div>
        </div>

        {showSettingsPanel && (
          <div className="rounded-2xl border border-sky-500/35 bg-slate-950/95 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <div className="text-sm font-black text-white">בחר מה ברצונך לאבטח עד לקצה (פרופיל הגנה אקטיבי):</div>
                <div className="text-xs text-slate-400">ההגדרות נשמרות אוטומטית ומסונכרנות לאזור האישי וללוח הבקרה.</div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-slate-400 ml-1">בדיקת צלילי התרעה ידנית:</span>
                <button type="button" onClick={() => triggerSmartAlert("safe", true)} className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/25">
                  צליל בטוח
                </button>
                <button type="button" onClick={() => triggerSmartAlert("caution", true)} className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-[11px] font-bold text-amber-300 hover:bg-amber-500/25">
                  צליל זהירות
                </button>
                <button type="button" onClick={() => triggerSmartAlert("danger", true)} className="px-2.5 py-1 rounded-lg bg-rose-500/15 border border-rose-500/30 text-[11px] font-bold text-rose-300 hover:bg-rose-500/25">
                  צליל סכנה!
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {SHIELD_PROFILES.map((prof) => {
                const active = shieldProfile === prof.id;
                return (
                  <button
                    key={prof.id}
                    type="button"
                    onClick={() => {
                      playSensoryCue("click");
                      updateShieldSettings(prof.id, autoAlertSound, strictPhishingGuard);
                    }}
                    className={`text-right p-3.5 rounded-2xl border transition space-y-1.5 ${
                      active
                        ? "border-sky-400 bg-sky-500/15 shadow-md"
                        : "border-slate-800 bg-slate-900/70 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-white">
                        {prof.icon}
                        <span>{prof.title}</span>
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{prof.desc}</p>
                    <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-sky-300">
                      {prof.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runInspection();
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <div className="relative flex-1">
            <Globe className="w-5 h-5 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              dir="ltr"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="הדבק כאן קישור מ-WhatsApp / SMS / מייל או כתובת אתר..."
              className="w-full rounded-2xl border border-slate-700 bg-slate-950/95 pr-11 pl-4 py-3.5 text-sm sm:text-base text-white font-mono focus:border-sky-500 focus:outline-none transition"
            />
          </div>

          <button
            type="button"
            onClick={pasteAndScanClipboard}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl border border-amber-500/40 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 font-extrabold text-xs sm:text-sm transition"
          >
            <ClipboardPaste className="w-4 h-4" />
            <span>הדבק ובדוק מהלוח</span>
          </button>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-l from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-extrabold text-sm sm:text-base shadow-lg transition disabled:opacity-60"
          >
            {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
            <span>{loading ? "סורק איומים..." : "סרוק אבטחה עכשיו"}</span>
          </button>
        </form>

        {!compact && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 font-semibold">בדיקה מהירה:</span>
            {QUICK_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setTargetUrl(preset.url);
                  runInspection(preset.url);
                }}
                className="text-xs px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900/70 text-slate-300 hover:border-sky-500/40 hover:text-white transition"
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
                    ? "border-sky-500/70 bg-sky-500/15 shadow-md"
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
        <div className="space-y-6">
          {/* באנר הכרעה נגד וירוסים, פישינג, התחזות והונאות */}
          <div
            className={`rounded-3xl border p-5 sm:p-6 shadow-2xl transition ${
              report.threatLevel === "danger"
                ? "border-rose-500 bg-gradient-to-l from-rose-950/90 via-rose-950/70 to-slate-950 animate-pulse"
                : report.threatLevel === "caution"
                  ? "border-amber-500/70 bg-gradient-to-l from-amber-950/70 via-slate-950 to-slate-950"
                  : "border-emerald-500/50 bg-gradient-to-l from-emerald-950/60 via-slate-950 to-slate-950"
            }`}
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                    report.threatLevel === "danger"
                      ? "bg-rose-500 text-white"
                      : report.threatLevel === "caution"
                        ? "bg-amber-500 text-slate-950"
                        : "bg-emerald-500 text-slate-950"
                  }`}
                >
                  {report.threatLevel === "danger" ? (
                    <ShieldAlert className="w-7 h-7" />
                  ) : report.threatLevel === "caution" ? (
                    <AlertTriangle className="w-7 h-7" />
                  ) : (
                    <ShieldCheck className="w-7 h-7" />
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-xs font-black px-2.5 py-0.5 rounded-full ${
                        report.threatLevel === "danger"
                          ? "bg-rose-500/20 text-rose-200 border border-rose-400/40"
                          : report.threatLevel === "caution"
                            ? "bg-amber-500/20 text-amber-200 border border-amber-400/40"
                            : "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40"
                      }`}
                    >
                      {report.threatLevel === "danger"
                        ? "התרעת סכנה קריטית"
                        : report.threatLevel === "caution"
                          ? "אזהרת זהירות"
                          : "מאומת נקי מאיומי פישינג"}
                    </span>

                    {report.wafDetected && (
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-400/30">
                        🛡️ מוגן חומת אש: {report.wafDetected}
                      </span>
                    )}

                    {report.liveFeedChecked && (
                      <span className="text-[11px] font-semibold text-slate-400">
                        • נסרק מול מודיעין פישינג חי (OpenPhish)
                      </span>
                    )}
                  </div>

                  <h3 className={`${isFamilyMode ? "text-xl sm:text-2xl" : "text-lg sm:text-xl"} font-black text-white`}>
                    {report.threatVerdictTitleHe}
                  </h3>
                  <p className={`${isFamilyMode ? "text-sm sm:text-base font-semibold" : "text-xs sm:text-sm"} text-slate-200`}>
                    {report.threatVerdictDescHe}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => triggerSmartAlert(report.threatLevel, true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900/90 hover:bg-slate-800 text-xs font-extrabold text-white shrink-0 transition"
              >
                <Volume2 className="w-4 h-4 text-sky-400" />
                <span>השמע התרעה קולית</span>
              </button>
            </div>

            {/* פירוט ממצאי פישינג, התחזות, קריפטו ונוזקות */}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-4 border-t border-slate-800/80">
              {report.threatSignals.map((sig) => (
                <div
                  key={sig.id}
                  className={`rounded-2xl border p-3.5 space-y-1 ${
                    sig.severity === "critical"
                      ? "border-rose-500/40 bg-rose-950/35"
                      : sig.severity === "warning"
                        ? "border-amber-500/40 bg-amber-950/30"
                        : "border-emerald-500/25 bg-emerald-950/20"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-white">{sig.titleHe}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-900/90 text-slate-300 shrink-0">
                      {sig.categoryHe}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{sig.detailHe}</p>
                </div>
              ))}
            </div>
          </div>

          {/* דוח הקשחת שרת ו-8 כותרות אבטחה */}
          <div className="rounded-3xl border border-sky-500/25 bg-slate-950/90 p-5 sm:p-7 space-y-6 shadow-2xl">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-slate-800">
              <div className="flex items-center gap-4">
                <div
                  className={`w-20 h-20 sm:w-24 sm:h-24 rounded-3xl flex flex-col items-center justify-center shadow-xl border shrink-0 ${
                    report.grade.startsWith("A")
                      ? "bg-gradient-to-b from-emerald-500 to-emerald-700 border-emerald-300/40 text-white"
                      : report.grade === "B"
                        ? "bg-gradient-to-b from-sky-500 to-sky-700 border-sky-300/40 text-white"
                        : report.wafDetected
                          ? "bg-gradient-to-b from-sky-600 to-indigo-700 border-sky-300/40 text-white"
                          : "bg-gradient-to-b from-amber-500 to-rose-600 border-amber-300/40 text-white"
                  }`}
                >
                  <span className="text-3xl sm:text-4xl font-black tracking-tight">{report.grade}</span>
                  <span className="text-[11px] font-bold opacity-90">{report.score}/100</span>
                </div>

                <div className="space-y-1">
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
                  <div dir="ltr" className="text-sm sm:text-base font-mono font-bold text-white break-all text-right">
                    {report.finalUrl}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300">{report.summaryHe}</p>
                  <div className="text-[11px] text-slate-400">
                    זמן בדיקה: {new Date(report.scannedAt).toLocaleString("he-IL")} • HTTP {report.statusCode} • תגובה: {report.responseTimeMs}ms • שרת: {report.serverTech}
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
                  className={`rounded-2xl border p-4 space-y-2.5 transition ${
                    chk.passed
                      ? "border-emerald-500/30 bg-emerald-950/15"
                      : "border-rose-500/30 bg-rose-950/15"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-extrabold text-white">{chk.labelHe}</div>
                      <div dir="ltr" className="text-xs font-mono text-slate-400 text-right">{chk.key}</div>
                    </div>
                    {chk.passed ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-xs font-bold text-emerald-300 shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" /> פעיל
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 border border-rose-500/30 px-2.5 py-0.5 text-xs font-bold text-rose-300 shrink-0">
                        <XCircle className="w-3.5 h-3.5" /> חסר
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">{chk.plainExplanationHe}</p>

                  <div dir="ltr" className="rounded-xl bg-slate-900/90 border border-slate-800 px-3 py-1.5 text-xs font-mono text-slate-200 break-all">
                    {chk.value}
                  </div>

                  {!chk.passed && chk.fixSnippet && (shieldProfile === "business-server" || !compact) && (
                    <div className="rounded-xl border border-sky-500/30 bg-sky-950/25 p-2.5 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-sky-300">קוד תיקון מומלץ להטמעה בשרת:</span>
                        <button
                          type="button"
                          onClick={() => copyFixHeader(chk.key, chk.fixSnippet)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-200 hover:text-white"
                        >
                          {copiedFixKey === chk.key ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedFixKey === chk.key ? "הועתק!" : "העתק כותרת"}</span>
                        </button>
                      </div>
                      <div dir="ltr" className="text-[11px] font-mono text-sky-100 break-all">
                        {chk.fixSnippet}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-3.5 text-xs text-slate-400 leading-relaxed">
              {report.disclaimerHe}
            </div>

            {!compact && (
              <BrandShareSealCard
                verificationId={`RADAR-${report.grade}-${report.score}`}
                title={`דוח אבטחת מידע חי: ציון ${report.grade} (${report.score}/100) — ${report.threatVerdictTitleHe}`}
                subtitle={`נבדק בזמן אמת ב-Tanami360 Security Radar עבור ${report.finalUrl}`}
                shareUrl="https://tanami360.com"
                shareMessage={`דוח אבטחה חי מ-Tanami360 Security Radar: ${report.finalUrl} — ציון ${report.grade} (${report.score}/100)`}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
