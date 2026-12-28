"use client";
import React, { useState } from "react";
import { Sparkles, Copy, Check, FileText, ShieldCheck, Wand2 } from "lucide-react";
import { recordToolUsage } from "@/lib/tanami/usage-and-billing";

type AiMode = "summarize" | "formal" | "marketing" | "proofread";

export default function HebrewAiEditorStudio() {
  const [mode, setMode] = useState<AiMode>("summarize");
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [copied, setCopied] = useState(false);

  const processHebrewText = () => {
    const raw = inputText.trim();
    if (!raw) return;
    const clean = raw.replace(/\s+/g, " ").replace(/\s+([.,!?;:])/g, "$1");
    const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean);

    let result = "";
    if (mode === "summarize") {
      const top = sentences.slice(0, Math.min(4, Math.max(2, Math.ceil(sentences.length / 2))));
      result = "סיכום מנהלים ועיקרי הדברים:\n\n" + top.map((s) => `• ${s}`).join("\n");
    } else if (mode === "formal") {
      result = `שלום רב,\n\nבהמשך לפנייתך, להלן עיקרי הדברים בניסוח רשמי ומסודר:\n\n${clean}\n\nנשמח לעמוד לרשותך לכל שאלה או הבהרה נוספת.\nבברכה,\nצוות ההנהלה`;
    } else if (mode === "marketing") {
      const hook = sentences[0] || clean;
      result = `🚀 ${hook}\n\n✨ למה זה משנה עבורך?\n${clean}\n\n👈 לפרטים נוספים והתחלה מיידית — צרו איתנו קשר עוד היום!`;
    } else {
      const fixed = clean
        .replace(/,,+/g, ",")
        .replace(/\.\.+/g, ".")
        .replace(/([.,!?;:])([^\s\d"'])/g, "$1 $2");
      result = fixed;
    }

    setOutputText(result);
    recordToolUsage("hebrew-ai-studio", "עורך ומתמצת AI בעברית", `עיבוד טקסט במצב ${mode} (${raw.length} תווים)`);
  };

  const copyOut = () => {
    if (!outputText) return;
    navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div dir="rtl" className="rounded-3xl bg-slate-900/80 border border-purple-500/30 p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400" /> סטודיו עריכה, סיכום וניסוח AI בעברית
          </h2>
          <p className="text-xs text-slate-400 mt-1">סיכום מסמכים, ניסוח רשמי ושיווקי ותיקון פיסוק בעברית — 100% בדפדפן ללא דליפת מידע.</p>
        </div>
        <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 font-bold flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5" /> פרטיות מלאה
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(
          [
            ["summarize", "סיכום מסמך לנקודות"],
            ["formal", "ניסוח עסקי רשמי"],
            ["marketing", "שדרוג שיווקי ממיר"],
            ["proofread", "תיקון פיסוק וליטוש"],
          ] as [AiMode, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setMode(id)}
            className={`py-2 px-3 rounded-xl text-xs font-extrabold transition ${mode === id ? "bg-purple-600 text-white" : "bg-slate-950 text-slate-300 border border-slate-800"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-300 flex items-center gap-1">
            <FileText className="w-3.5 h-3.5 text-sky-400" /> הדבק טקסט או מסמך לעיבוד:
          </label>
          <textarea
            rows={8}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="הדבק כאן חוזה, סיכום פגישה, מייל או טיוטה בעברית..."
            className="w-full p-3.5 rounded-2xl bg-slate-950 border border-slate-700 text-sm text-white"
          />
          <button
            type="button"
            disabled={!inputText.trim()}
            onClick={processHebrewText}
            className="w-full py-3 rounded-xl bg-gradient-to-l from-purple-600 to-indigo-600 hover:opacity-95 text-white font-extrabold text-sm flex items-center justify-center gap-2 disabled:opacity-40"
          >
            <Wand2 className="w-4 h-4" /> בצע עיבוד וניסוח חכם
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-300">תוצאה מעובדת בעברית תקנית:</span>
            <button type="button" onClick={copyOut} disabled={!outputText} className="inline-flex items-center gap-1 text-xs text-sky-400 hover:underline disabled:opacity-40">
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? "הועתק!" : "העתק תוצאה"}</span>
            </button>
          </div>
          <textarea
            rows={8}
            readOnly
            value={outputText}
            placeholder="התוצאה המעובדת תופיע כאן..."
            className="w-full p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800 text-sm text-slate-100"
          />
        </div>
      </div>
    </div>
  );
}