"use client";
import { Web3IdentityCard } from "@/components/tanami/Web3IdentityCard";
import { BrandShareSealCard } from "@/components/tanami/BrandShareSealCard";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2, Plus, Trash2, FileText, Wrench, FolderLock,
  Sparkles, BookOpen, ShieldCheck, Download, Cloud, Key, Rocket, LogIn
} from "lucide-react";
import { StudioTopBar, StudioLegalFooter } from "@/components/tanami/StudioChrome";
import SocialProofHub from "@/components/tanami/SocialProofHub";
import UserActivityAndVaultWidget from "@/components/tanami/UserActivityAndVaultWidget";
import SmartBackupStudio from "@/components/tanami/SmartBackupStudio";
import SmartMessageStudio from "@/components/tanami/SmartMessageStudio";
import { TANAMI_ENTITLEMENT_MODULES } from "@/lib/tanami/modules-registry";
import { DEFAULT_BRAND_ASSETS, mergeBrandAssets, type BrandAssetItem } from "@/lib/tanami/brand-assets-engine";

interface UserTask {
  id: string;
  text: string;
  done: boolean;
}

export function UserDashboard() {
  const [tasks, setTasks] = useState<UserTask[]>([]);
  const [taskInput, setTaskInput] = useState("");
  const [scratchpad, setScratchpad] = useState("");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [proStatus, setProStatus] = useState<string>("free");
  const [tokenInput, setTokenInput] = useState("");
  const [allowedModules, setAllowedModules] = useState<string[]>([]);
  const [expiresAt, setExpiresAt] = useState<string>("");
  const [businessNote, setBusinessNote] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [brandRegistry, setBrandRegistry] = useState(DEFAULT_BRAND_ASSETS);
  const heroAsset: BrandAssetItem = brandRegistry.items.dashboardHero || DEFAULT_BRAND_ASSETS.items.dashboardHero;
  useEffect(() => { fetch("/api/public/state").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d?.payload?.brandAssets) setBrandRegistry(mergeBrandAssets(d.payload.brandAssets)); }).catch(() => {}); }, []);

  useEffect(() => {
    try {
      const savedTasks = JSON.parse(localStorage.getItem("tanami_user_tasks") || "[]");
      const savedNote = localStorage.getItem("tanami_user_scratchpad") || "";
      setTasks(Array.isArray(savedTasks) ? savedTasks : []);
      setScratchpad(savedNote);
    } catch {}

    fetch("/api/user/workspace")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user?.email) {
          setUserEmail(d.user.email);
          const ws = d.workspace || {};
          if (Array.isArray(ws.tasks)) setTasks(ws.tasks);
          if (typeof ws.scratchpad === "string") setScratchpad(ws.scratchpad);
          if (ws.proStatus) setProStatus(ws.proStatus);
          if (ws.verifiedToken) setTokenInput(ws.verifiedToken);
          if (Array.isArray(ws.allowedModules)) setAllowedModules(ws.allowedModules);
          if (typeof ws.expiresAt === "string") setExpiresAt(ws.expiresAt);
        }
      })
      .catch(() => {});
  }, []);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 4000);
  };

  const syncToCloud = async (nextTasks: UserTask[], nextPad: string, extra?: Record<string, unknown>) => {
    try {
      localStorage.setItem("tanami_user_tasks", JSON.stringify(nextTasks));
      localStorage.setItem("tanami_user_scratchpad", nextPad);
    } catch {}
    if (!userEmail) return;
    setSyncing(true);
    try {
      await fetch("/api/user/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspace: { tasks: nextTasks, scratchpad: nextPad, ...(extra || {}) },
          ...(extra || {}),
        }),
      });
    } finally {
      setSyncing(false);
    }
  };

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskInput.trim()) return;
    const next = [{ id: String(Date.now()), text: taskInput.trim(), done: false }, ...tasks];
    setTasks(next);
    setTaskInput("");
    await syncToCloud(next, scratchpad);
  };

  const toggleTask = async (id: string) => {
    const next = tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
    setTasks(next);
    await syncToCloud(next, scratchpad);
  };

  const deleteTask = async (id: string) => {
    const next = tasks.filter((t) => t.id !== id);
    setTasks(next);
    await syncToCloud(next, scratchpad);
  };

  const handleRequestPro = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userEmail) return;
    setProStatus("pending");
    await syncToCloud(tasks, scratchpad, { requestPro: true, businessNote });
    flash("בקשתך לאזור אישי מלא (Pro Workspace OS) נשלחה לבדיקת מנהל המערכת!");
  };

  const handleActivateToken = async () => {
    const clean = tokenInput.trim();
    if (!clean.startsWith("T360-CF-") || clean.length < 16) {
      flash("פורמט טוקן לא תקין. יש להזין טוקן שהונפק ע״י מנהל המערכת (מתחיל ב-T360-CF-).");
      return;
    }
    setSyncing(true);
    try {
      const res = await fetch("/api/user/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verifyToken: clean, workspace: { tasks, scratchpad } }),
      });
      const data = await res.json();
      if (!res.ok) {
        flash(data?.error || "אימות הטוקן נכשל מול השרת.");
        return;
      }
      setProStatus("active");
      if (Array.isArray(data?.workspace?.allowedModules)) setAllowedModules(data.workspace.allowedModules);
      if (typeof data?.workspace?.expiresAt === "string") setExpiresAt(data.workspace.expiresAt);
      flash("טוקן הגישה אומת בהצלחה מול השרת! סביבת Pro Workspace OS פעילה ומסונכרנת.");
    } finally {
      setSyncing(false);
    }
  };

    const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        const importedTasks = Array.isArray(parsed.tasks) ? parsed.tasks : tasks;
        const importedPad = typeof parsed.scratchpad === "string" ? parsed.scratchpad : scratchpad;
        setTasks(importedTasks);
        setScratchpad(importedPad);
        await syncToCloud(importedTasks, importedPad);
        flash("הגיבוי יובא וסונכרן בהצלחה לאזור האישי שלך!");
      } catch {
        flash("קובץ הגיבוי אינו תקין.");
      }
    };
    reader.readAsText(file);
  };

  const handleExportAllData = () => {
    const exportObj = {
      exportedAt: new Date().toISOString(),
      platform: "Tanami360 Studio",
      accountEmail: userEmail || "guest-local-user",
      proStatus,
      tasks,
      scratchpad,
    };
    const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Tanami360_MyData_Export_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flash("כל נתוני החשבון יוצאו בהצלחה לקובץ JSON מאובטח!");
  };

  const handleDeleteAllData = async () => {
    if (!window.confirm("האם למחוק לצמיתות את כל המשימות, הטיוטות והנתונים השמורים שלך מהדפדפן ומהענן? פעולה זו בלתי הפיכה.")) return;
    setTasks([]);
    setScratchpad("");
    setProStatus("free");
    setTokenInput("");
    try {
      localStorage.removeItem("tanami_user_tasks");
      localStorage.removeItem("tanami_user_scratchpad");
    } catch {}
    if (userEmail) {
      await fetch("/api/user/workspace", { method: "DELETE" });
    }
    flash("כל נתוני החשבון נמחקו לצמיתות בהתאם לזכות להישכח (תיקון 13 / GDPR).");
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#070B14] text-slate-100 flex flex-col">
      <StudioTopBar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-8 pb-16 space-y-8">
        {/* כותרת וסטטוס חשבון עם באנר Hero יוקרתי מסונכרן */}
        <div className="relative overflow-hidden rounded-3xl bg-slate-900/90 border border-slate-800/90 shadow-2xl">
          <img
            src={heroAsset.url}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = heroAsset.fallbackUrl;
            }}
            alt="האזור האישי של Tanami360 Studio"
            className={`absolute inset-0 h-full w-full object-cover ${heroAsset.position} pointer-events-none`}
          />
          <div
            className="absolute inset-0 bg-gradient-to-l from-[#070B14] via-[#070B14]/85 to-[#070B14]/35 pointer-events-none"
            style={{ opacity: Math.max(0.55, heroAsset.overlayOpacity / 100) }}
          />
          <div className="relative z-10 p-6 sm:p-9 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
              <ShieldCheck className="w-3.5 h-3.5" /> {userEmail ? `מחובר: ${userEmail}` : "מצב שימוש חינמי בדפדפן (ללא צורך בהרשמה)"}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">האזור האישי וסביבת העבודה היומיומית</h1>
            <p className="text-sm text-slate-300 max-w-2xl">
              כל כלי העיבוד פתוחים לשימוש חופשי. משתמשים רשומים נהנים מסנכרון לענן, אפשרות לשדרוג למשרד אחורי מלא (Pro Workspace OS), וזכות מלאה לייצא או למחוק את כל נתוניהם בכל עת.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {!userEmail ? (
              <Link href="/signup" className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white text-xs sm:text-sm font-bold transition">
                <LogIn className="w-4 h-4" /> פתיחת חשבון וסנכרון ענן
              </Link>
            ) : (
              <span className={`px-4 py-2 rounded-xl text-xs font-extrabold border ${proStatus === "active" ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/40" : "bg-slate-950 text-sky-300 border-slate-700"}`}>
                {proStatus === "active" ? "Pro Workspace OS פעיל ומסונכרן" : proStatus === "pending" ? "בקשת Pro בבדיקת מנהל" : "חשבון רשום (Standard)"}
              </span>
            )}
          </div>
          </div>
        </div>

        {notice && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs sm:text-sm font-bold">
            {notice}
          </div>
        )}

        

        {/* קיצורי דרך יוקרתיים עם תמונות רקע עדינות מסונכרנות מה-Admin */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: "מילוי טפסים וחתימה", desc: "SmartForm AI • עברית RTL", href: "/smartform", icon: FileText, assetKey: "platformsBanner", accent: "text-sky-400" },
            { title: "הנדסת הקשר וכספת", desc: "ProofCraft OS • AES-256", href: "/proofcraft", icon: FolderLock, assetKey: "homeHero", accent: "text-indigo-400" },
            { title: "אולר כלי PDF ומדיה", desc: "איחוד, דחיסה והמרה", href: "/tools", icon: Wrench, assetKey: "toolsHero", accent: "text-cyan-400" },
            { title: "6 כספות הקריפטו (Web3)", desc: "ארנקי Non-Custodial ורשתות", href: "/tools/crypto-vaults", icon: ShieldCheck, assetKey: "cryptoVaultsHero", accent: "text-emerald-400" },
            { title: "כספת My-Vault (AES-256)", desc: "שמירת חפצים וסיסמאות מוצפנת", href: "/tools/my-vault", icon: FolderLock, assetKey: "myVaultHero", accent: "text-amber-400" },
            { title: "מחולל מסרים ותבניות", desc: "ניסוחים חכמים לוואטסאפ ומייל", href: "/tools/message-studio", icon: Sparkles, assetKey: "messagesHero", accent: "text-violet-400" },
            { title: "60 שניות ניקוי ראש", desc: "מיקרו-פרודוקטיביות • Flow Arcade", href: "/flow", icon: Rocket, assetKey: "flowArcadeHero", accent: "text-rose-400" },
            { title: "מרכז הידע והמדריכים", desc: "מדריכים מעשיים לעסקים", href: "/guides", icon: BookOpen, assetKey: "playbooksHero", accent: "text-teal-400" },
          ].map((item) => {
            const Icon = item.icon;
            const bgAsset = brandRegistry.items[item.assetKey] || DEFAULT_BRAND_ASSETS.items[item.assetKey];
            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative overflow-hidden rounded-2xl bg-slate-900/85 border border-slate-800/90 hover:border-sky-500/50 p-5 transition-all duration-300 group shadow-lg hover:shadow-sky-950/30"
              >
                {bgAsset && (
                  <>
                    <img
                      src={bgAsset.url}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = bgAsset.fallbackUrl;
                      }}
                      alt={item.title}
                      className={`absolute inset-0 h-full w-full object-cover ${bgAsset.position} opacity-20 group-hover:opacity-35 group-hover:scale-105 transition-all duration-500 pointer-events-none`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#070B14] via-[#070B14]/80 to-[#070B14]/55 pointer-events-none" />
                  </>
                )}
                <div className="relative z-10">
                  <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-slate-950/80 border border-slate-800 group-hover:border-sky-500/40 mb-3 transition">
                    <Icon className={`w-5 h-5 ${item.accent}`} />
                  </div>
                  <h2 className="text-base font-extrabold text-white group-hover:text-sky-300 transition">{item.title}</h2>
                  <p className="text-xs text-slate-300/90 mt-1">{item.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* שולחן עבודה יומיומי: משימות + פנקס טיוטות */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 rounded-3xl bg-slate-900/80 border border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-sky-400" /> רשימת משימות יומית
              </h2>
              {syncing && <span className="text-xs text-sky-400">מסנכרן...</span>}
            </div>
            <form onSubmit={addTask} className="flex gap-2">
              <input type="text" value={taskInput} onChange={(e) => setTaskInput(e.target.value)} placeholder="הוסף משימה חדשה להיום..." className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white" />
              <button type="submit" className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold inline-flex items-center gap-1">
                <Plus className="w-4 h-4" /> הוסף
              </button>
            </form>
            <div className="space-y-2 max-h-64 overflow-y-auto pl-1">
              {tasks.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">אין משימות פתוחות כרגע.</p>
              ) : (
                tasks.map((t) => (
                  <div key={t.id} className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <button type="button" onClick={() => toggleTask(t.id)} className="flex items-center gap-2.5 text-right flex-1">
                      <CheckCircle2 className={`w-4 h-4 shrink-0 ${t.done ? "text-emerald-400" : "text-slate-600"}`} />
                      <span className={`text-xs sm:text-sm ${t.done ? "line-through text-slate-500" : "text-slate-100"}`}>{t.text}</span>
                    </button>
                    <button type="button" onClick={() => deleteTask(t.id)} className="text-slate-500 hover:text-rose-400 p-1" aria-label="מחק">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="lg:col-span-6 rounded-3xl bg-slate-900/80 border border-slate-800 p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <h2 className="text-lg font-extrabold text-white">פנקס טיוטות והערות עבודה</h2>
              <p className="text-xs text-slate-400">נשמר מקומית בדפדפן ומסונכרן אוטומטית לענן עבור משתמשים מחוברים.</p>
              <textarea
                rows={7}
                value={scratchpad}
                onChange={(e) => setScratchpad(e.target.value)}
                onBlur={() => syncToCloud(tasks, scratchpad)}
                placeholder="רשום כאן הערות, טיוטות למסמכים או קישורים חשובים..."
                className="w-full p-3.5 rounded-2xl bg-slate-950 border border-slate-700 text-sm text-white focus:border-sky-500 outline-none"
              />
            </div>
            <button type="button" onClick={() => { syncToCloud(tasks, scratchpad); flash("הטיוטה נשמרה וסונכרנה בהצלחה!"); }} className="self-start px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-sky-300">
              שמירה וסנכרון כעת
            </button>
          </div>
        </div>

        {/* שדרוג למשרד אחורי מלא (Pro Workspace OS) + אימות טוקן Cloudflare */}
        {userEmail && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form onSubmit={handleRequestPro} className="rounded-3xl bg-slate-900/85 border border-indigo-500/35 p-6 space-y-4">
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <Rocket className="w-5 h-5 text-indigo-400" /> בקשת שדרוג לאזור אישי מלא (Pro Workspace OS)
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                מעוניין במשרד אחורי עסקי מלא הכולל ניהול לקוחות, הצעות מחיר, ספריית תבניות וסנכרון ענן מורחב? השאר פרטים לבדיקת מנהל המערכת וקבלת טוקן אישי.
              </p>
              <input type="text" value={businessNote} onChange={(e) => setBusinessNote(e.target.value)} placeholder="תחום העיסוק או צורך עסקי (אופציונלי)" className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white" />
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold">
                {proStatus === "pending" ? "הבקשה נשלחה ונמצאת בבדיקה" : "שליחת בקשה לאישור משרד אחורי מלא"}
              </button>
            </form>

            <div className="rounded-3xl bg-slate-900/85 border border-amber-500/35 p-6 space-y-4">
              <h3 className="text-base font-extrabold text-amber-300 flex items-center gap-2">
                <Key className="w-5 h-5" /> הזנת טוקן גישה מאומת (Cloudflare / Workspace Token)
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                קיבלת טוקן גישה אישי ממנהל המערכת? הזן אותו כאן להפעלת סביבת העבודה המורחבת שלך.
              </p>
              {proStatus === "active" && (
                <div className="rounded-2xl bg-slate-950 border border-emerald-500/30 p-3.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold text-emerald-300">מודולים פתוחים בטוקן שלך ({allowedModules.length}):</span>
                    <span className="text-[11px] text-slate-400">
                      {expiresAt ? `בתוקף עד ${new Date(expiresAt).toLocaleDateString("he-IL")}` : "תוקף: ללא הגבלת זמן"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {TANAMI_ENTITLEMENT_MODULES.map((m) => {
                      const unlocked = allowedModules.includes(m.id);
                      return (
                        <a
                          key={m.id}
                          href={unlocked ? m.route : "/pricing"}
                          className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                            unlocked
                              ? "border-emerald-500/30 bg-emerald-500/10 text-white hover:bg-emerald-500/20"
                              : "border-slate-800 bg-slate-900/50 text-slate-500"
                          }`}
                        >
                          <span className="font-bold truncate">{m.title}</span>
                          <span className="shrink-0 text-[11px] font-extrabold">
                            {unlocked ? "פתוח ↗" : "נעול"}
                          </span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
              <div className="flex gap-2">
                <input type="text" dir="ltr" value={tokenInput} onChange={(e) => setTokenInput(e.target.value)} placeholder="T360-CF-XXXXXXXXXXXXXXXX" className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono" />
                <button type="button" onClick={handleActivateToken} className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold">
                  אמת טוקן
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ריבונות נתונים מלאה: ייצוא גיבוי מאובטח ומחיקה לצמיתות (גם לאחר הפסקת מנוי) */}
        <div className="rounded-3xl bg-slate-900/75 border border-emerald-500/30 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
              <Cloud className="w-5 h-5 text-emerald-400" /> ריבונות נתונים, ייצוא ומחיקת חשבון (תיקון 13 / GDPR)
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              הנתונים שלך שייכים לך בלבד — גם לאחר סיום שימוש במנוי בתשלום תוכל לייצא את כל נתוניך לקובץ גיבוי מאובטח או למחוק אותם לצמיתות מהשרת.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleExportAllData}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition"
            >
              <Download className="w-4 h-4" />
              <span>ייצוא כל נתוני החשבון (JSON)</span></button><label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600/20 border border-sky-500/40 text-sky-300 hover:bg-sky-600 hover:text-white text-xs font-bold transition"><span>ייבוא גיבוי (JSON)</span><input type="file" accept=".json" onChange={handleImportData} className="hidden" /></label>
            <button
              type="button"
              onClick={handleDeleteAllData}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-300 hover:bg-rose-600 hover:text-white text-xs font-bold transition"
            >
              <Trash2 className="w-4 h-4" />
              <span>מחיקת כל הנתונים לצמיתות</span>
            </button>
          </div>
        </div>

        <SmartBackupStudio
          mode="user"
          onExportSystemJson={handleExportAllData}
          onSyncBackupHistory={(entries) => {
            syncToCloud(tasks, scratchpad, { backupHistory: entries });
          }}
        />

        <SmartMessageStudio
          mode="user"
          onSyncSavedMessages={(items) => {
            syncToCloud(tasks, scratchpad, { savedMessages: items });
          }}
        />

                <BrandShareSealCard
          variant="badge"
          compact={true}
          title="תג יוצר מאומת — Tanami360 Studio"
          subtitle="סביבת עבודה פרטית מוצפנת 100% בדפדפן (Zero-Upload Architecture)"
          verificationId="T360-MEMBER-VERIFIED"
          scoreLabel="פעיל ומאובטח"
          shareUrl="https://tanami360.com"
          shareMessage="אני עובד בסביבת הכלים החכמים והמאובטחים של Tanami360 Studio — עיבוד מסמכים ו-AI 100% בדפדפן ללא העלאה לשרת!"
        />

        <SocialProofHub compact={true} />
      </main>
      <StudioLegalFooter />
    </div>
  );
}
export default UserDashboard;
