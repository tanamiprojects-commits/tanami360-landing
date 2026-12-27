"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText, Image as ImageIcon, Video, Lock, ShieldCheck,
  Sparkles, CheckSquare, Plus, Trash2, Rocket, ExternalLink, Clock
} from "lucide-react";
import { StudioTopBar, StudioLegalFooter } from "@/components/tanami/StudioChrome";
import SocialProofHub from "@/components/tanami/SocialProofHub";

interface DailyTask {
  id: string;
  text: string;
  done: boolean;
  createdAt: string;
}

interface MonetizationConfig {
  enabled?: boolean;
  planName?: string;
  monthlyPriceIls?: number;
  checkoutUrl?: string;
  providerName?: string;
  ctaLabel?: string;
}

export function UserDashboard() {
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [newTask, setNewTask] = useState("");
  const [quickNotes, setQuickNotes] = useState("");
  const [monetization, setMonetization] = useState<MonetizationConfig | null>(null);

  useEffect(() => {
    try {
      const savedTasks = localStorage.getItem("tanami_user_daily_tasks");
      if (savedTasks) setTasks(JSON.parse(savedTasks));
      const savedNotes = localStorage.getItem("tanami_user_scratchpad");
      if (savedNotes) setQuickNotes(savedNotes);
    } catch {}

    fetch("/api/reviews")
      .then((r) => r.json())
      .then((d) => {
        if (d.monetization) setMonetization(d.monetization);
      })
      .catch(() => {});
  }, []);

  const persistTasks = (next: DailyTask[]) => {
    setTasks(next);
    try {
      localStorage.setItem("tanami_user_daily_tasks", JSON.stringify(next));
    } catch {}
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    const item: DailyTask = {
      id: `t_${Date.now()}`,
      text: newTask.trim(),
      done: false,
      createdAt: new Date().toLocaleDateString("he-IL"),
    };
    persistTasks([item, ...tasks]);
    setNewTask("");
  };

  const toggleTask = (id: string) => {
    persistTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const removeTask = (id: string) => {
    persistTasks(tasks.filter((t) => t.id !== id));
  };

  const handleNotesChange = (val: string) => {
    setQuickNotes(val);
    try {
      localStorage.setItem("tanami_user_scratchpad", val);
    } catch {}
  };

  const quickTools = [
    { title: "SmartForm AI — מילוי טפסים וחתימה", desc: "העלאת PDF/סריקה, הקלדה בעברית וייצוא", href: "/smartform", icon: FileText, color: "text-sky-400" },
    { title: "סטודיו PDF ומסמכים מקומי", desc: "איחוד, פיצול וחילוץ עמודים בדפדפן", href: "/tools", icon: ShieldCheck, color: "text-emerald-400" },
    { title: "מכווץ תמונות ווידאו (WASM)", desc: "הקטנת נפח קבצים ב-80% ללא שרת", href: "/tools", icon: ImageIcon, color: "text-amber-400" },
    { title: "ProofCraft OS — כספת מוצפנת", desc: "אריזת פרומפטים והצפנת Zero-Knowledge", href: "/proofcraft", icon: Lock, color: "text-purple-400" },
  ];

  return (
    <div dir="rtl" className="min-h-screen bg-[#070B14] text-slate-100">
      <StudioTopBar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30 mb-2">
              <Sparkles className="w-3.5 h-3.5" /> האזור האישי של Tanami360 • שמירה מקומית מאובטחת
            </span>
            <h1 className="text-3xl font-extrabold text-white">סביבת העבודה היומיומית שלך</h1>
            <p className="text-sm text-slate-400 mt-1">
              כל המשימות, הפתקים וקיצורי הדרך נשמרים מקומית אצלך בדפדפן בפרטיות מלאה.
            </p>
          </div>

          {monetization?.enabled && monetization?.checkoutUrl ? (
            <a
              href={monetization.checkoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-l from-amber-500 to-orange-600 text-slate-950 font-extrabold text-sm shadow-lg hover:opacity-95 transition"
            >
              <Rocket className="w-4 h-4" />
              <span>{monetization.ctaLabel || `שדרוג ל-${monetization.planName || "Pro"}`}</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          ) : (
            <Link
              href="/#studio-services"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition"
            >
              <Rocket className="w-4 h-4" />
              <span>הזמנת משרד אחורי מותאם לעסק ←</span>
            </Link>
          )}
        </div>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickTools.map((tool, i) => {
            const Icon = tool.icon;
            return (
              <Link
                key={i}
                href={tool.href}
                className="rounded-2xl bg-slate-900/75 border border-slate-800 hover:border-sky-500/40 p-5 space-y-2 transition group"
              >
                <Icon className={`w-6 h-6 ${tool.color}`} />
                <h2 className="text-sm font-bold text-white group-hover:text-sky-300 transition">{tool.title}</h2>
                <p className="text-xs text-slate-400">{tool.desc}</p>
              </Link>
            );
          })}
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-slate-900/70 border border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-emerald-400" /> רשימת משימות יומית
              </h2>
              <span className="text-xs text-slate-400">{tasks.filter((t) => !t.done).length} פתוחות</span>
            </div>

            <form onSubmit={addTask} className="flex gap-2">
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="הוסף משימה חדשה (לדוגמה: למלא טופס 101, לאחד חוזים)..."
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:border-sky-500 outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> הוסף
              </button>
            </form>

            <div className="space-y-2 max-h-64 overflow-y-auto">
              {tasks.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">אין עדיין משימות. הוסף משימה למעלה כדי להתחיל.</p>
              ) : (
                tasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-800/80"
                  >
                    <button
                      type="button"
                      onClick={() => toggleTask(t.id)}
                      className={`text-right text-xs sm:text-sm flex-1 ${t.done ? "line-through text-slate-500" : "text-slate-200"}`}
                    >
                      {t.text}
                    </button>
                    <span className="text-[10px] text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {t.createdAt}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeTask(t.id)}
                      className="text-slate-500 hover:text-rose-400 p-1"
                      aria-label="מחק משימה"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-3xl bg-slate-900/70 border border-slate-800 p-6 flex flex-col justify-between space-y-3">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Video className="w-5 h-5 text-amber-400" /> פנקס טיוטות והערות מהיר (Local Vault)
              </h2>
              <p className="text-xs text-slate-400">נשמר אוטומטית בדפדפן שלך בלבד — אידיאלי להעתקת טקסטים, סיכומי שיחות ופרומפטים.</p>
            </div>
            <textarea
              rows={9}
              value={quickNotes}
              onChange={(e) => handleNotesChange(e.target.value)}
              placeholder="הקלד כאן הערות, טיוטות למסמכים או קישורים חשובים..."
              className="w-full flex-1 p-4 rounded-2xl bg-slate-950 border border-slate-800 text-sm text-slate-200 focus:border-sky-500 outline-none resize-none"
            />
          </div>
        </section>
      </main>

      <SocialProofHub compact={true} />
      <StudioLegalFooter />
    </div>
  );
}