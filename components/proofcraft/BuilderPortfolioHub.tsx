"use client";
import React, { useEffect, useState } from "react";
import { Award, Briefcase, CheckCircle2, ExternalLink, Save, ShieldCheck } from "lucide-react";
import type { BuilderProfile } from "@/lib/proofcraft/proofcraft-store";

const STORAGE_KEY = "tanami360_builder_profile_v1";

const DEFAULT_PROFILE: BuilderProfile = {
  fullName: "",
  headline: "",
  yearsWithAI: "2+",
  primaryTools: "Next.js, TypeScript, Supabase, AI Agents",
  architectureCase: "",
  projectTitle: "",
  projectLiveUrl: "",
  projectProblemSolved: "",
  debuggingStory: "",
  portfolioPitch: "",
  targetAudience: "עסקים, סטארטאפים ולקוחות B2B",
  shareOnFeed: true,
  completedStepIds: ["step-1"],
  adminVerified: false,
  certificateId: `T360-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
  updatedAt: new Date().toISOString(),
};

export default function BuilderPortfolioHub() {
  const [profile, setProfile] = useState<BuilderProfile>(DEFAULT_PROFILE);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setProfile({ ...DEFAULT_PROFILE, ...JSON.parse(raw) });
    } catch {}
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = { ...profile, updatedAt: new Date().toISOString() };
    setProfile(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {}
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30 mb-2">
            <Briefcase className="w-3.5 h-3.5" /> פרופיל עסקי, תיק עבודות ותעודת אימות
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">בניית פרופיל מפתח / עסק ותיק עבודות מקצועי</h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            הגדר את כרטיס הביקור ההנדסי שלך, תעד פרויקטים חיים ובעיות שפתרת, והפק כרטיס תיק עבודות מוכן לשיתוף מול לקוחות.
          </p>
        </div>
        <div className="px-4 py-2 rounded-2xl bg-slate-950 border border-slate-700 text-xs text-slate-300">
          מזהה תיק עבודות: <strong className="text-emerald-400 font-mono">{profile.certificateId}</strong>
        </div>
      </div>

      {savedToast && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs sm:text-sm font-bold">
          הפרופיל העסקי ותיק העבודות נשמרו בהצלחה!
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* טופס עריכת הפרופיל ותיק העבודות */}
        <form onSubmit={handleSave} className="lg:col-span-7 rounded-3xl bg-slate-900/85 border border-slate-800 p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-200 mb-1">שם מלא / שם המותג העסקי *</label>
              <input
                type="text"
                required
                value={profile.fullName}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                placeholder="לדוגמה: Tanami360 Studio · Tanami360 Studio"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-600 text-sm text-white focus:border-sky-400 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-200 mb-1">כותרת מקצועית (Headline) *</label>
              <input
                type="text"
                required
                value={profile.headline}
                onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                placeholder="אדריכל מערכות AI, פיתוח SaaS ואוטומציה"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-600 text-sm text-white focus:border-sky-400 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-200 mb-1">שם פרויקט הדגל בתיק העבודות *</label>
              <input
                type="text"
                required
                value={profile.projectTitle}
                onChange={(e) => setProfile({ ...profile, projectTitle: e.target.value })}
                placeholder="לדוגמה: SmartForm AI & BackOffice OS"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-600 text-sm text-white focus:border-sky-400 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-200 mb-1">קישור חי לפרויקט (Live URL)</label>
              <input
                type="url"
                dir="ltr"
                value={profile.projectLiveUrl}
                onChange={(e) => setProfile({ ...profile, projectLiveUrl: e.target.value })}
                placeholder="https://https://tanami360.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-600 text-sm text-white focus:border-sky-400 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-200 mb-1">מחסנית טכנולוגית וכלים מרכזיים</label>
            <input
              type="text"
              value={profile.primaryTools}
              onChange={(e) => setProfile({ ...profile, primaryTools: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-600 text-sm text-white focus:border-sky-400 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-200 mb-1">הבעיה העסקית שנפתרה והערך ללקוח *</label>
            <textarea
              rows={3}
              required
              value={profile.projectProblemSolved}
              onChange={(e) => setProfile({ ...profile, projectProblemSolved: e.target.value })}
              placeholder="תאר בקצרה את האתגר, הפתרון האדריכלי והתוצאה המדידה..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-600 text-sm text-white focus:border-sky-400 outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-bold transition"
          >
            <Save className="w-4 h-4" /> שמירת הפרופיל ותיק העבודות
          </button>
        </form>

        {/* תצוגה מקדימה חיה של כרטיס הפרופיל העסקי */}
        <div className="lg:col-span-5 rounded-3xl bg-gradient-to-b from-slate-900 to-slate-950 border border-sky-500/35 p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                <ShieldCheck className="w-3.5 h-3.5" /> כרטיס פרופיל עסקי מאומת
              </span>
              <Award className="w-5 h-5 text-amber-400" />
            </div>

            <div>
              <h3 className="text-xl font-extrabold text-white">{profile.fullName || "השם או שם העסק שלך"}</h3>
              <p className="text-sm text-sky-400 font-semibold mt-0.5">{profile.headline || "הכותרת המקצועית שלך תופיע כאן"}</p>
            </div>

            <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300">פרויקט דגל: {profile.projectTitle || "טרם הוזן"}</span>
                {profile.projectLiveUrl && (
                  <a href={profile.projectLiveUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-sky-400 inline-flex items-center gap-1 font-bold">
                    צפייה <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {profile.projectProblemSolved || "כאן יוצג תיאור הבעיה שפתרת והערך העסקי ללקוחות שלך."}
              </p>
            </div>

            <div className="text-xs text-slate-400">
              <strong className="text-slate-200">טכנולוגיות:</strong> {profile.primaryTools}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
              <CheckCircle2 className="w-4 h-4" /> מוכן לשיתוף מול לקוחות
            </span>
            <span className="font-mono">{profile.certificateId}</span>
          </div>
        </div>
      </div>
    </div>
  );
}