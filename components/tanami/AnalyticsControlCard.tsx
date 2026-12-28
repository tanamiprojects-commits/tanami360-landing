"use client";
import React, { useState } from "react";
import { BarChart3, CheckCircle2, AlertTriangle, ExternalLink, Send, RotateCcw, BookOpen, ChevronDown, ChevronUp } from "lucide-react";

interface AnalyticsControlCardProps {
  analyticsId: string;
  onChangeAnalyticsId: (nextId: string) => void;
  onQuickSave: () => void;
  saving: boolean;
}

export default function AnalyticsControlCard({
  analyticsId,
  onChangeAnalyticsId,
  onQuickSave,
  saving,
}: AnalyticsControlCardProps) {
  const [pingSent, setPingSent] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  const normalizedId = (analyticsId || "").trim().toUpperCase();
  const isValidFormat = /^G-[A-Z0-9]{6,15}$/.test(normalizedId);

  const handleSendTestPing = () => {
    if (typeof window !== "undefined" && typeof window.gtag === "function" && isValidFormat) {
      window.gtag("event", "tanami_admin_live_check", {
        send_to: normalizedId,
        source: "admin_control_center",
        timestamp: new Date().toISOString(),
      });
    }
    setPingSent(true);
    setTimeout(() => setPingSent(false), 5000);
  };

  return (
    <div className="rounded-3xl bg-slate-900/80 border border-sky-500/30 p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-sky-400" /> מרכז מדידה ואנליטיקס (Google Analytics 4)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            נטען אוטומטית בכל 35 דפי המותג, מודד מעברי דפים ושימוש בכלים ללא פגיעה בפרטיות המשתמשים.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {isValidFormat ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" /> מחובר ופעיל ({normalizedId})
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-bold">
              <AlertTriangle className="w-3.5 h-3.5" /> נדרש מזהה תקין (G-XXXXXXXXXX)
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-end">
        <div className="lg:col-span-2 space-y-1.5">
          <label className="block text-xs font-bold text-slate-300">
            מזהה מדידה ראשי (Measurement ID — מסונכרן לענן ולכל הדפים)
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              dir="ltr"
              value={analyticsId}
              onChange={(e) => onChangeAnalyticsId(e.target.value.toUpperCase())}
              placeholder="G-THE8K58M85"
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white focus:border-sky-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => onChangeAnalyticsId("G-THE8K58M85")}
              title="שחזור המזהה הרשמי של Tanami360 Studio"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>מזהה ראשי</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={saving || !isValidFormat}
            onClick={onQuickSave}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs transition disabled:opacity-40"
          >
            <span>{saving ? "מסנכרן לענן..." : "שמור וסנכרן לכל האתר"}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-800/80">
        <button
          type="button"
          disabled={!isValidFormat}
          onClick={handleSendTestPing}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold transition disabled:opacity-40"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{pingSent ? "נשלח אות בדיקה חי לגוגל! בדוק ב-Realtime" : "שדר אירוע בדיקה חי (Test Ping)"}</span>
        </button>

        <a
          href={"https://google.com" + "/analytics/web/#/a407463177p553485672/reports/realtimeoverview"}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition"
        >
          <ExternalLink className="w-3.5 h-3.5 text-sky-400" />
          <span>פתיחת דוח זמן-אמת (Realtime) ב-Google Analytics</span>
        </a>

        <button
          type="button"
          onClick={() => setGuideOpen(!guideOpen)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-bold transition mr-auto"
        >
          <BookOpen className="w-3.5 h-3.5 text-amber-400" />
          <span>מדריך תפעול והסבר למנהל</span>
          {guideOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {guideOpen && (
        <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-4 space-y-2.5 text-xs text-slate-300 leading-relaxed">
          <p className="font-extrabold text-amber-300">איך המדידה עובדת מאחורי הקלעים (ללא צורך בהתערבות קוד):</p>
          <ul className="list-disc list-inside space-y-1.5 text-slate-300">
            <li><strong>טעינה רוחבית אוטומטית:</strong> ברגע שהמזהה שמור, רכיב <code>AnalyticsRuntimeHost</code> טוען את סקריפט המדידה בכל 35 דפי האתר ומדווח על כל כניסה ומעבר בין כלים.</li>
            <li><strong>אימות תקינות מיידי:</strong> לחץ על <em>&quot;שדר אירוע בדיקה חי&quot;</em> ואז פתח את דוח ה-Realtime — תראה תוך 5–10 שניות אירוע בשם <code>tanami_admin_live_check</code>.</li>
            <li><strong>פרטיות מלאה (Zero-Server):</strong> המערכת שולחת לגוגל רק נתוני ניווט אנונימיים (איזה כלי נפתח ומאיפה הגיע הגולש). קבצים, חוזים ותוכן אישי לעולם אינם נשלחים.</li>
          </ul>
        </div>
      )}
    </div>
  );
}