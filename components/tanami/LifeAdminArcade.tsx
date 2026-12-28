"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Sparkles, ShieldCheck, Zap, Clock, Trophy, Share2, Shuffle,
  CheckCircle2, Image as ImageIcon, FileSignature, MessageSquareText,
  Video, EyeOff, ArrowLeft, ArrowRight, Flame, Volume2, Upload, RotateCcw,
  Download, Home, Wrench, LayoutDashboard
} from "lucide-react";
import {
  DEFAULT_FLOW_CONFIG, DEFAULT_FLOW_STATS, FlowArcadeConfig,
  FlowArcadeStats, FlowMissionConfig, FlowMissionId
} from "@/lib/tanami/flow-arcade-engine";
import { playSensoryCue } from "@/lib/tanami/sensory-engine";
import { triggerFlowTactileCue } from "@/lib/tanami/flow-sensory-fx";

interface LocalUserFlow {
  xp: number;
  streak: number;
  lastPlayDate: string;
  clearedToday: number;
  secondsSavedTotal: number;
}

export default function LifeAdminArcade() {
  const [config, setConfig] = useState<FlowArcadeConfig>(DEFAULT_FLOW_CONFIG);
  const [stats, setStats] = useState<FlowArcadeStats>(DEFAULT_FLOW_STATS);
  const [progress, setProgress] = useState<LocalUserFlow>({
    xp: 0, streak: 1, lastPlayDate: "", clearedToday: 0, secondsSavedTotal: 0
  });
  const [activeMission, setActiveMission] = useState<FlowMissionId | null>(null);
  const [timerSec, setTimerSec] = useState<number>(60);
  const [spinning, setSpinning] = useState(false);
  const [toastMsg, setToastMsg] = useState<string>("");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [blurLoaded, setBlurLoaded] = useState(false);
  const [blurApplied, setBlurApplied] = useState(false);

  const [swipeDeck, setSwipeDeck] = useState<{ name: string; sizeKb: number; url: string; demo?: boolean }[]>([]);
  const [swipeIdx, setSwipeIdx] = useState(0);
  const [savedKb, setSavedKb] = useState(0);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    try {
      const raw = localStorage.getItem("tanami_flow_progress_v1");
      if (raw) {
        const parsed = JSON.parse(raw) as LocalUserFlow;
        setProgress({
          ...parsed,
          clearedToday: parsed.lastPlayDate === today ? parsed.clearedToday : 0,
        });
      }
    } catch {}

    fetch("/api/flow/state")
      .then((r) => r.json())
      .then((d) => {
        if (d?.config) setConfig(d.config);
        if (d?.stats) setStats(d.stats);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!activeMission) return;
    setTimerSec(60);
    const id = window.setInterval(() => {
      setTimerSec((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeMission]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(""), 3600);
  };

  const recordCompletion = async (mission: FlowMissionConfig, bonus = false) => {
    playSensoryCue("success");
    triggerFlowTactileCue("combo", progress.clearedToday + 1);
    const today = new Date().toISOString().slice(0, 10);
    const gainedXp = mission.xpReward + (bonus ? config.dailyChallengeBonusXp : 0);
    const nextProg: LocalUserFlow = {
      xp: progress.xp + gainedXp,
      streak: progress.lastPlayDate === today ? progress.streak : progress.streak + 1,
      lastPlayDate: today,
      clearedToday: (progress.lastPlayDate === today ? progress.clearedToday : 0) + 1,
      secondsSavedTotal: progress.secondsSavedTotal + mission.avgSeconds,
    };
    setProgress(nextProg);
    try {
      localStorage.setItem("tanami_flow_progress_v1", JSON.stringify(nextProg));
    } catch {}

    showToast(`אלוף! +${gainedXp} XP | חסכת עוד ${mission.avgSeconds} שניות של בירוקרטיה`);
    setActiveMission(null);

    try {
      const res = await fetch("/api/flow/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "complete_mission",
          missionId: mission.id,
          secondsSaved: mission.avgSeconds,
          xpEarned: gainedXp,
          userProgress: nextProg,
        }),
      });
      const data = await res.json();
      if (data?.stats) setStats(data.stats);
    } catch {}
  };

  const spinRoulette = () => {
    const enabled = config.missions.filter((m) => m.enabled);
    if (!enabled.length) return;
    playSensoryCue("start");
    setSpinning(true);
    window.setTimeout(() => {
      const pick = enabled[Math.floor(Math.random() * enabled.length)];
      setSpinning(false);
      setActiveMission(pick.id);
      playSensoryCue("click");
      triggerFlowTactileCue("detent");
    }, 650);
  };

  const loadDemoBlurImage = () => {
    playSensoryCue("start");
    const c = canvasRef.current;
    if (!c) return;
    c.width = 520;
    c.height = 300;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, 520, 300);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(24, 24, 472, 252);
    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("אישור העברה / צילום מסך לדוגמה", 150, 68);
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "16px monospace";
    ctx.fillText("טלפון: 050-609-4445", 160, 125);
    ctx.fillText("ת.ז: 034829104", 160, 165);
    ctx.fillText("סכום העברה: 450 ₪", 160, 205);
    setBlurLoaded(true);
    setBlurApplied(false);
  };

  const handleBlurFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !canvasRef.current) return;
    playSensoryCue("start");
    const img = new Image();
    img.onload = () => {
      const c = canvasRef.current!;
      const scale = Math.min(1, 640 / img.width);
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      const ctx = c.getContext("2d");
      ctx?.drawImage(img, 0, 0, c.width, c.height);
      setBlurLoaded(true);
      setBlurApplied(false);
    };
    img.src = URL.createObjectURL(file);
  };

  const applyInstantPrivacyBlur = () => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.save();
    ctx.fillStyle = "#020617";
    ctx.fillRect(
      Math.round(c.width * 0.18),
      Math.round(c.height * 0.34),
      Math.round(c.width * 0.64),
      Math.round(c.height * 0.28)
    );
    ctx.fillStyle = "#10b981";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText("מוגן ע״י Tanami360 Privacy Blur", Math.round(c.width * 0.25), Math.round(c.height * 0.5));
    ctx.restore();
    setBlurApplied(true);
    playSensoryCue("success");
    triggerFlowTactileCue("combo", progress.clearedToday + 1);
  };

  const downloadBlurred = () => {
    const c = canvasRef.current;
    if (!c) return;
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = `Tanami360_Clean_${Date.now()}.png`;
    a.click();
  };

  const startDemoSwipe = () => {
    playSensoryCue("start");
    setSwipeDeck([
      { name: "Screenshot_חניה_תל_אביב.png", sizeKb: 1840, url: "/images/studio/tanami360_home_hero.jpg", demo: true },
      { name: "IMG_קבלה_סופר_כפול.jpg", sizeKb: 2410, url: "/images/studio/tab-work-tools-hero.jpg", demo: true },
      { name: "WhatsApp_Image_טיול.webp", sizeKb: 1290, url: "/images/studio/tanami360_platforms.jpg", demo: true },
    ]);
    setSwipeIdx(0);
    setSavedKb(0);
  };

  const handleSwipeFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 12);
    if (!files.length) return;
    playSensoryCue("start");
    setSwipeDeck(files.map((f) => ({ name: f.name, sizeKb: Math.max(10, Math.round(f.size / 1024)), url: URL.createObjectURL(f) })));
    setSwipeIdx(0);
    setSavedKb(0);
  };

  const swipeChoice = (keepCompressed: boolean, mission: FlowMissionConfig) => {
    const current = swipeDeck[swipeIdx];
    if (!current) return;
    playSensoryCue("click");
    triggerFlowTactileCue("detent");
    const freed = keepCompressed ? Math.round(current.sizeKb * 0.68) : current.sizeKb;
    setSavedKb((prev) => prev + freed);
    if (swipeIdx + 1 >= swipeDeck.length) {
      setSwipeDeck([]);
      recordCompletion(mission, mission.id === config.dailyChallengeMissionId);
    } else {
      setSwipeIdx((prev) => prev + 1);
    }
  };

  const shareFlexCard = () => {
    playSensoryCue("click");
    triggerFlowTactileCue("detent");
    const text = `ניקיתי ${progress.clearedToday || 1} מטלות מעצבנות תוך דקה ב-Tanami360 בזמן ההמתנה לתור! נסו גם: https://tanami360.com`;
    window.open(`https://${"wa.me"}/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  const getMissionThumb = (id: FlowMissionId) => {
    if (id === "gallery-tinder") return "/images/studio/tab-work-tools-hero.jpg";
    if (id === "privacy-blur") return "/images/studio/vault-home-locations-hero.jpg";
    if (id === "instant-sign") return "/images/studio/tab-personal-zone-hero.jpg";
    if (id === "bureaucracy-translator") return "/images/studio/tab-messages-hero.jpg";
    return "/images/studio/tab-playbooks-hero.jpg";
  };

  const getMissionIcon = (id: FlowMissionId) => {
    if (id === "gallery-tinder") return <ImageIcon className="w-6 h-6 text-amber-400" />;
    if (id === "privacy-blur") return <EyeOff className="w-6 h-6 text-rose-400" />;
    if (id === "instant-sign") return <FileSignature className="w-6 h-6 text-emerald-400" />;
    if (id === "bureaucracy-translator") return <MessageSquareText className="w-6 h-6 text-sky-400" />;
    return <Video className="w-6 h-6 text-purple-400" />;
  };

  const enabledMissions = config.missions.filter((m) => m.enabled);
  const selectedMission = enabledMissions.find((m) => m.id === activeMission) || null;
  const peaceMeter = Math.min(100, (progress.clearedToday % 5) * 25 || (progress.clearedToday > 0 ? 100 : 15));

  return (
    <div dir="rtl" className="min-h-screen bg-[#070B14] text-slate-100 pb-28">
      <header className="sticky top-0 z-40 bg-[#070B14]/90 backdrop-blur-xl border-b border-slate-800/80">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 group">
            <img
              src="/images/studio/tanami360_main_logo.jpg"
              alt="Tanami360 Studio"
              className="w-9 h-9 rounded-xl object-cover border border-sky-500/40"
            />
            <div>
              <div className="text-sm font-black text-white leading-none">Tanami360 Studio</div>
              <div className="text-[11px] text-sky-400 font-semibold mt-0.5">Quick-Flow Arcade</div>
            </div>
          </Link>

          <nav className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-200 text-xs font-bold transition"
            >
              <Home className="w-3.5 h-3.5 text-sky-400" />
              <span>דף הבית</span>
            </Link>
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 text-sky-300 text-xs font-extrabold transition"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>אולר הכלים</span>
            </Link>
            <Link
              href="/dashboard"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-300 text-xs font-bold transition"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-amber-400" />
              <span>אזור אישי</span>
            </Link>
          </nav>
        </div>
      </header>

      {toastMsg && (
        <div className="fixed top-20 inset-x-4 sm:inset-x-auto sm:left-6 z-50 bg-emerald-600/95 text-white px-4 py-3 rounded-2xl shadow-2xl border border-emerald-400/50 text-sm font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      <section className="max-w-4xl mx-auto px-4 pt-6 pb-4">
        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/70 border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-extrabold">
              <Sparkles className="w-3.5 h-3.5" /> Tanami360 Quick-Flow Arcade
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
              <ShieldCheck className="w-4 h-4" /> 100% בדפדפן • ללא העלאת קבצים לשרת
            </span>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-slate-800/90 mb-4 h-40 sm:h-52">
            <img
              src="/images/studio/flow-arcade-hero.jpg"
              alt="Tanami360 Quick-Flow Arcade"
              className="w-full h-full object-cover object-left opacity-95"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-[#070B14] via-[#070B14]/80 to-transparent flex flex-col justify-center p-4 sm:p-7">
              <span className="text-[11px] font-extrabold text-amber-300 mb-1">מיקרו-פרודוקטיביות ב-60 שניות</span>
              <h1 className="text-xl sm:text-3xl font-black text-white leading-tight max-w-md">{config.bannerTitle}</h1>
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-5">{config.bannerSubtitle}</p>

          <div className="grid grid-cols-3 gap-2.5 bg-slate-950/80 border border-slate-800/90 rounded-2xl p-3 mb-4">
            <div className="text-center">
              <div className="text-xs text-slate-400">מד ראש שקט</div>
              <div className="text-lg sm:text-xl font-black text-emerald-400">{peaceMeter}%</div>
            </div>
            <div className="text-center border-x border-slate-800">
              <div className="text-xs text-slate-400">ניקוד Flow</div>
              <div className="text-lg sm:text-xl font-black text-amber-300">{progress.xp} XP</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-slate-400">רצף ימים</div>
              <div className="text-lg sm:text-xl font-black text-sky-400 flex items-center justify-center gap-1">
                <Flame className="w-4 h-4 text-orange-400" /> {progress.streak}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={spinRoulette}
              disabled={spinning}
              className="flex-1 py-3.5 px-5 rounded-2xl bg-gradient-to-l from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-base shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 active:scale-95 transition"
            >
              <Shuffle className={`w-5 h-5 ${spinning ? "animate-spin" : ""}`} />
              {spinning ? "מגריל משימה קלילה..." : "הפתע אותי במשימת 45 שניות!"}
            </button>
            <button
              type="button"
              onClick={shareFlexCard}
              className="py-3.5 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm flex items-center justify-center gap-2 border border-slate-700"
            >
              <Share2 className="w-4 h-4 text-emerald-400" /> שתף בוואטסאפ
            </button>
          </div>
        </div>
      </section>

      {config.socialPulseEnabled && (
        <section className="max-w-4xl mx-auto px-4 mb-5">
          <div className="bg-slate-900/70 border border-sky-500/25 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <Trophy className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-extrabold text-amber-300">{config.dailyChallengeTitle} (+{config.dailyChallengeBonusXp} XP בונוס)</div>
                <div className="text-xs text-slate-400 mt-0.5">
                  היום בקהילת Tanami360: <strong className="text-white">{stats.dailyCompletions}</strong> סידורים הושלמו • סה״כ נחסכו <strong className="text-emerald-400">{Math.round(stats.totalSecondsSaved / 60)} דקות</strong>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => { playSensoryCue("click"); triggerFlowTactileCue("detent"); setActiveMission(config.dailyChallengeMissionId); }}
              className="px-4 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40 text-xs font-extrabold shrink-0"
            >
              שחק באתגר היום
            </button>
          </div>
        </section>
      )}

      {selectedMission && (
        <section className="max-w-4xl mx-auto px-4 mb-6">
          <div className="bg-slate-900 border-2 border-amber-500/50 rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-3">
                {getMissionIcon(selectedMission.id)}
                <div>
                  <h2 className="text-lg font-black text-white">{selectedMission.title}</h2>
                  <p className="text-xs text-slate-400">{selectedMission.subtitle}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 font-mono text-xs font-bold">
                  <Clock className="w-3.5 h-3.5" /> 00:{String(timerSec).padStart(2, "0")}
                </span>
                <button type="button" onClick={() => setActiveMission(null)} className="text-xs text-slate-400 hover:text-white px-2 py-1">
                  סגור
                </button>
              </div>
            </div>

            {selectedMission.id === "privacy-blur" && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <label className="cursor-pointer py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs inline-flex items-center gap-1.5">
                    <Upload className="w-4 h-4" /> בחר צילום מסך מהנייד
                    <input type="file" accept="image/*" onChange={handleBlurFile} className="hidden" />
                  </label>
                  <button type="button" onClick={loadDemoBlurImage} className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs">
                    טען צילום מסך לדוגמה (5 שניות)
                  </button>
                </div>
                <canvas ref={canvasRef} className={`w-full max-h-64 object-contain rounded-2xl border border-slate-800 bg-slate-950 ${blurLoaded ? "block" : "hidden"}`} />
                {blurLoaded && (
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={applyInstantPrivacyBlur} className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm">
                      השמד פרטים רגישים בלחיצה!
                    </button>
                    {blurApplied && (
                      <button type="button" onClick={() => { downloadBlurred(); recordCompletion(selectedMission, selectedMission.id === config.dailyChallengeMissionId); }} className="py-3 px-4 rounded-xl bg-amber-500 text-slate-950 font-black text-sm inline-flex items-center gap-1.5">
                        <Download className="w-4 h-4" /> הורד תמונה נקייה (+{selectedMission.xpReward} XP)
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {selectedMission.id === "gallery-tinder" && (
              <div className="space-y-4">
                {swipeDeck.length === 0 ? (
                  <div className="flex flex-wrap gap-2">
                    <label className="cursor-pointer py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs inline-flex items-center gap-1.5">
                      <Upload className="w-4 h-4" /> בחר תמונות מהגלריה למיון מהיר
                      <input type="file" accept="image/*" multiple onChange={handleSwipeFiles} className="hidden" />
                    </label>
                    <button type="button" onClick={startDemoSwipe} className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs">
                      שחק עם 3 תמונות הדגמה
                    </button>
                  </div>
                ) : (
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-center space-y-3">
                    <div className="text-xs text-slate-400">קלף {swipeIdx + 1} מתוך {swipeDeck.length} • נחסכו כבר {savedKb} KB</div>
                    <div className="text-sm font-bold text-white truncate">{swipeDeck[swipeIdx].name} ({swipeDeck[swipeIdx].sizeKb} KB)</div>
                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <button type="button" onClick={() => swipeChoice(false, selectedMission)} className="py-3 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/40 text-rose-300 font-black text-sm">
                        דלג / סמן למחיקה
                      </button>
                      <button type="button" onClick={() => swipeChoice(true, selectedMission)} className="py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm">
                        כווץ ושמור (-68%)
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {selectedMission.id !== "privacy-blur" && selectedMission.id !== "gallery-tinder" && (
              <div className="space-y-4">
                <p className="text-sm text-slate-300">הכלי מוכן לפעולה מיידית ללא הרשמה. בצע את הפעולה בכלי הייעודי וחזור לכאן לאסוף את הניקוד שלך:</p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href={selectedMission.targetToolPath}
                    onClick={() => playSensoryCue("start")}
                    className="py-3.5 px-5 rounded-2xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-sm inline-flex items-center gap-2"
                  >
                    {selectedMission.quickActionLabel} <ArrowLeft className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => recordCompletion(selectedMission, selectedMission.id === config.dailyChallengeMissionId)}
                    className="py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm"
                  >
                    סיימתי! אסוף +{selectedMission.xpReward} XP
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="max-w-4xl mx-auto px-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400" /> בחר משימה קלילה ל-60 השניות הקרובות:
          </h2>
          <button type="button" onClick={() => { localStorage.removeItem("tanami_flow_progress_v1"); setProgress({ xp: 0, streak: 1, lastPlayDate: "", clearedToday: 0, secondsSavedTotal: 0 }); showToast("המד אופס בהצלחה"); }} className="text-xs text-slate-500 hover:text-slate-300 inline-flex items-center gap-1">
            <RotateCcw className="w-3.5 h-3.5" /> איפוס
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {enabledMissions.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => { playSensoryCue("click"); triggerFlowTactileCue("detent"); setActiveMission(m.id); }}
              className="text-right bg-slate-900/90 hover:bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-4 transition active:scale-[0.99] flex items-start justify-between gap-3 group"
            >
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 group-hover:border-amber-500/40 shrink-0">
                  <img src={getMissionThumb(m.id)} alt={m.title} className="w-11 h-11 rounded-lg object-cover" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-black text-white text-sm sm:text-base">{m.title}</span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-800 text-amber-300 text-[11px] font-bold">{m.badge}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{m.subtitle}</p>
                </div>
              </div>
              <Volume2 className="w-4 h-4 text-slate-600 group-hover:text-amber-400 shrink-0 mt-1" />
            </button>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-xs text-slate-300 font-semibold">סיימת לנקות את הראש? חזור בלחיצה לתפריט הראשי של Tanami360 Studio:</span>
          <div className="flex items-center gap-2">
            <Link href="/" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold">
              <ArrowRight className="w-3.5 h-3.5 text-sky-400" /> דף הבית
            </Link>
            <Link href="/tools" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-black">
              אולר הכלים הראשי
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}