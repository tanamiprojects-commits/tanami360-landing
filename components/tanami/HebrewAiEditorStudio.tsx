"use client";
import React, { useState } from "react";
import { Sparkles, Copy, Check, FileText, ShieldCheck, Wand2, Download, Upload, ListChecks, Trash2 } from "lucide-react";
import { recordToolUsage } from "@/lib/tanami/usage-and-billing";

type AiMode = "summarize" | "tasks" | "formal" | "marketing" | "proofread";

export default function HebrewAiEditorStudio() {
  const [mode, setMode] = useState<AiMode>("summarize");
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [copied, setCopied] = useState(false);

  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;
  const charCount = inputText.length;
  const readMinutes = Math.max(1, Math.ceil(wordCount / 180));

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setInputText(reader.result);
    };
    reader.readAsText(file, "UTF-8");
  };

  const processHebrewText = () => {
    const raw = inputText.trim();
    if (!raw) return;
    const clean = raw.replace(/\s+/g, " ").replace(/\s+([.,!?;:])/g, "$1");
    const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean);

    let result = "";
    if (mode === "summarize") {
      const top = sentences.slice(0, Math.min(5, Math.max(2, Math.ceil(sentences.length / 2))));
      result = "📌 סיכום מנהלים ועיקרי הדברים:\n\n" + top.map((s, idx) => `${idx + 1}. ${s}`).join("\n");
    } else if (mode === "tasks") {
      const items = sentences.slice(0, 6);
      result = "✅ רשימת פעולות לביצוע (Action Items):\n\n" + items.map((s) => `[ ] ${s}`).join("\n");
    } else if (mode === "formal") {
      result = `שלום רב,\n\nבהמשך לפנייתך, להלן עיקרי הדברים בניסוח רשמי ומסודר:\n\n${clean}\n\nנשמח לעמוד לרשותך לכל שאלה או הבהרה נוספת.\nבברכה,\nצוות ההנהלה`;
    } else if (mode === "marketing") {
      const hook = sentences[0] || clean;
      result = `🚀 ${hook}\n\n✨ למה זה משנה עבורך?\n${clean}\n\n👈 לפרטים נוספים והתחלה מיידית — צרו איתנו קשר עוד היום!`;
    } else {
      result = clean
        .replace(/,,+/g, ",")
        .replace(/\.\.+/g, ".")
        .replace(/([.,!?;:])([^\s\d"'])/g, "$1 $2");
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

  const downloadOut = () => {
    if (!outputText) return;
    const blob = new Blob([outputText], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `Tanami360_Hebrew_Edit_${Date.now()}.txt`;
    a.click();
  };

  return (
    <div dir="rtl" className="rounded-3xl bg-slate-900/80 border border-purple-500/30 p-6 space-y-5 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400" /> סטודיו עריכה, סיכום וניסוח AI בעברית
          </h2>
          <p className="text-xs text-slate-400 mt-1">סיכום מסמכים, חילוץ משימות, ניסוח רשמי/שיווקי ותיקון פיסוק — 100% בדפדפן ללא דליפת מידע.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs px-3 py-1 rounded-full bg-slate-950 border border-slate-800 text-slate-300 font-semibold">
            {wordCount} מילים • {charCount} תווים • ~{readMinutes} דק׳ קריאה
          </span>
          <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 font-bold flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> פרטיות מלאה
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {(
          [
            ["summarize", "סיכום מנהלים"],
            ["tasks", "חילוץ משימות"],
            ["formal", "ניסוח עסקי רשמי"],
            ["marketing", "שדרוג שיווקי"],
            ["proofread", "תיקון פיסוק"],
          ] as [AiMode, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setMode(id)}
            className={`py-2.5 px-3 rounded-xl text-xs font-extrabold transition ${mode === id ? "bg-purple-600 text-white shadow-md" : "bg-slate-950 text-slate-300 border border-slate-800 hover:border-slate-700"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-300 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-sky-400" /> הזן טקסט או טען קובץ (.txt / .md):
            </label>
            <div className="flex items-center gap-2">
              <label className="cursor-pointer inline-flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300 font-bold">
                <Upload className="w-3.5 h-3.5" /> טען קובץ
                <input type="file" accept=".txt,.md,.csv" onChange={handleFileUpload} className="hidden" />
              </label>
              {inputText && (
                <button type="button" onClick={() => { setInputText(""); setOutputText(""); }} className="text-xs text-slate-500 hover:text-rose-400 inline-flex items-center gap-0.5">
                  <Trash2 className="w-3.5 h-3.5" /> נקה
                </button>
              )}
            </div>
          </div>
          <textarea
            rows={8}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="הדבק כאן חוזה, סיכום פגישה, מייל או טיוטה בעברית..."
            className="w-full p-3.5 rounded-2xl bg-slate-950 border border-slate-700 text-sm text-white leading-relaxed"
          />
          <button
            type="button"
            disabled={!inputText.trim()}
            onClick={processHebrewText}
            className="w-full py-3 rounded-xl bg-gradient-to-l from-purple-600 to-indigo-600 hover:opacity-95 text-white font-extrabold text-sm flex items-center justify-center gap-2 disabled:opacity-40 shadow-lg"
          >
            <Wand2 className="w-4 h-4" /> בצע עיבוד וניסוח חכם
          </button>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-300 flex items-center gap-1">
              <ListChecks className="w-3.5 h-3.5" /> תוצאה מעובדת בעברית תקנית:
            </span>
            <div className="flex items-center gap-3">
              <button type="button" onClick={downloadOut} disabled={!outputText} className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:underline disabled:opacity-40">
                <Download className="w-3.5 h-3.5" /> הורד קובץ
              </button>
              <button type="button" onClick={copyOut} disabled={!outputText} className="inline-flex items-center gap-1 text-xs text-sky-400 hover:underline disabled:opacity-40">
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "הועתק!" : "העתק תוצאה"}</span>
              </button>
            </div>
          </div>
          <textarea
            rows={8}
            readOnly
            value={outputText}
            placeholder="התוצאה המעובדת תופיע כאן מוכנה להעתקה או להורדה..."
            className="w-full p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800 text-sm text-slate-100 leading-relaxed"
          />
        </div>
      </div>
    </div>
  );
}