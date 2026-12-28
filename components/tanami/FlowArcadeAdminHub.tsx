"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Sparkles, Save, ExternalLink, RefreshCw, CheckCircle2, BarChart3 } from "lucide-react";
import {
  DEFAULT_FLOW_CONFIG, DEFAULT_FLOW_STATS, FlowArcadeConfig,
  FlowArcadeStats, FlowMissionId
} from "@/lib/tanami/flow-arcade-engine";
import { playSensoryCue } from "@/lib/tanami/sensory-engine";

export default function FlowArcadeAdminHub() {
  const [config, setConfig] = useState<FlowArcadeConfig>(DEFAULT_FLOW_CONFIG);
  const [stats, setStats] = useState<FlowArcadeStats>(DEFAULT_FLOW_STATS);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  const loadState = () => {
    fetch("/api/flow/state")
      .then((r) => r.json())
      .then((d) => {
        if (d?.config) setConfig(d.config);
        if (d?.stats) setStats(d.stats);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadState();
  }, []);

  const saveConfig = async () => {
    setSaving(true);
    playSensoryCue("start");
    try {
      const res = await fetch("/api/flow/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "admin_save_config", config }),
      });
      const data = await res.json();
      if (data?.ok) {
        setConfig(data.config);
        playSensoryCue("success");
        setSavedMsg("הגדרות מתחם הפנאי (/flow) סונכרנו ל-Supabase בהצלחה!");
        window.setTimeout(() => setSavedMsg(""), 4000);
      }
    } catch {
      playSensoryCue("error");
    } finally {
      setSaving(false);
    }
  };

  const updateMission = (id: FlowMissionId, patch: Record<string, unknown>) => {
    setConfig((prev) => ({
      ...prev,
      missions: prev.missions.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Sparkles className="w-6 h-6 text-amber-400" />
          <div>
            <h2 className="text-lg font-black text-white">ניהול מתחם הפנאי והמשחקים (/flow)</h2>
            <p className="text-xs text-slate-400">שליטה מלאה על משימות הספרינט, אתגר היום, ניקוד XP ונתוני הקהילה בזמן אמת</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={loadState} className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300" title="רענן נתונים">
            <RefreshCw className="w-4 h-4" />
          </button>
          <Link href="/flow" target="_blank" className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold inline-flex items-center gap-1.5">
            צפייה בדף החי <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={saveConfig}
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black inline-flex items-center gap-1.5 shadow-lg"
          >
            <Save className="w-4 h-4" /> {saving ? "מסנכרן..." : "שמור וסנכרן לענן"}
          </button>
        </div>
      </div>

      {savedMsg && (
        <div className="bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {savedMsg}
        </div>
      )}

      {/* טלמטריה חיה */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-400 flex items-center gap-1"><BarChart3 className="w-3.5 h-3.5 text-sky-400" /> משימות שהושלמו היום</div>
          <div className="text-2xl font-black text-white mt-1">{stats.dailyCompletions}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-400">סה״כ משימות בקהילה</div>
          <div className="text-2xl font-black text-amber-300 mt-1">{stats.totalTasksCleared.toLocaleString()}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-400">זמן מצטבר שנחסך לגולשים</div>
          <div className="text-2xl font-black text-emerald-400 mt-1">{Math.round(stats.totalSecondsSaved / 60)} דקות</div>
        </div>
      </div>

      {/* הגדרות ראשיות ואתגר יומי */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap gap-6">
          <label className="inline-flex items-center gap-2 text-sm font-bold text-white cursor-pointer">
            <input type="checkbox" checked={config.arcadeEnabled} onChange={(e) => setConfig({ ...config, arcadeEnabled: e.target.checked })} className="accent-amber-500 w-4 h-4" />
            הפעל מתחם /flow באתר
          </label>
          <label className="inline-flex items-center gap-2 text-sm font-bold text-white cursor-pointer">
            <input type="checkbox" checked={config.socialPulseEnabled} onChange={(e) => setConfig({ ...config, socialPulseEnabled: e.target.checked })} className="accent-sky-500 w-4 h-4" />
            הצג פס קהילה חי (Social Pulse) ואתגר יומי
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">כותרת ראשית ב-Hero</label>
            <input value={config.bannerTitle} onChange={(e) => setConfig({ ...config, bannerTitle: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white" />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">כותרת אתגר היום</label>
            <input value={config.dailyChallengeTitle} onChange={(e) => setConfig({ ...config, dailyChallengeTitle: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white" />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">משימת אתגר היום</label>
            <select value={config.dailyChallengeMissionId} onChange={(e) => setConfig({ ...config, dailyChallengeMissionId: e.target.value as FlowMissionId })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white">
              {config.missions.map((m) => (
                <option key={m.id} value={m.id}>{m.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">בונוס XP לאתגר היום</label>
            <input type="number" value={config.dailyChallengeBonusXp} onChange={(e) => setConfig({ ...config, dailyChallengeBonusXp: Number(e.target.value) || 0 })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white" />
          </div>
        </div>
      </div>

      {/* ניהול 5 המשימות */}
      <div className="space-y-3">
        <h3 className="text-sm font-extrabold text-slate-300">ניהול משימות הספרינט (5 כרטיסיות המשחק):</h3>
        {config.missions.map((m) => (
          <div key={m.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-3 flex items-center gap-2">
              <input type="checkbox" checked={m.enabled} onChange={(e) => updateMission(m.id, { enabled: e.target.checked })} className="accent-emerald-500 w-4 h-4" />
              <input value={m.title} onChange={(e) => updateMission(m.id, { title: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white" />
            </div>
            <div className="md:col-span-5">
              <input value={m.subtitle} onChange={(e) => updateMission(m.id, { subtitle: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300" />
            </div>
            <div className="md:col-span-2 flex items-center gap-1">
              <span className="text-[11px] text-slate-400">שניות:</span>
              <input type="number" value={m.avgSeconds} onChange={(e) => updateMission(m.id, { avgSeconds: Number(e.target.value) || 30 })} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-xs text-white" />
            </div>
            <div className="md:col-span-2 flex items-center gap-1">
              <span className="text-[11px] text-amber-400">XP:</span>
              <input type="number" value={m.xpReward} onChange={(e) => updateMission(m.id, { xpReward: Number(e.target.value) || 20 })} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-xs text-amber-300 font-bold" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}