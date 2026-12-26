"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Sparkles, Copy, Check, Printer, Plus, Trash2, Link2, FileCheck2, Layers, Cpu, ArrowLeft } from "lucide-react";

interface PromptItem { id: string; title: string; body: string; }

export function PlatformWorkspaces({ slug }: { slug: string }) {
  // 1. Custom OS Builder state
  const [osMods, setOsMods] = useState<Record<string, boolean>>({ crm: true, ledger: true, rights: true, marketing: true });

  // 2. SmartForm AI (CV Generator) state
  const [cvName, setCvName] = useState("");
  const [cvRole, setCvRole] = useState("");
  const [cvContact, setCvContact] = useState("");
  const [cvSummary, setCvSummary] = useState("");
  const [cvExp, setCvExp] = useState("");

  // 3. ProofCraft OS (Prompt Vault + Smart UTM Links) state
  const [prompts, setPrompts] = useState<PromptItem[]>([
    { id: "p1", title: "פרומפט אפיון מוצר SaaS מדויק", body: "פעל כאדריכל תוכנה בכיר. נתח את הרעיון הבא והחזר: 1. קהל יעד 2. מסך ראשי 3. מבנה טבלאות מאובטח 4. תכנית השקה ב-3 שלבים:" },
  ]);
  const [pTitle, setPTitle] = useState("");
  const [pBody, setPBody] = useState("");
  const [utmBase, setUtmBase] = useState("https://tanami360.com");
  const [utmSource, setUtmSource] = useState("linkedin");
  const [utmCampaign, setUtmCampaign] = useState("launch_2026");

  // 4. AI Builder Toolkit (Smart Context Brief) state
  const [bIdea, setBIdea] = useState("");
  const [bAudience, setBAudience] = useState("");
  const [bFeatures, setBFeatures] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedPrompts = JSON.parse(localStorage.getItem("tanami_studio_prompts") || "null");
      if (Array.isArray(savedPrompts) && savedPrompts.length > 0) setPrompts(savedPrompts);
    } catch {}
  }, []);

  const copyStr = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const addPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pTitle.trim() || !pBody.trim()) return;
    const next = [{ id: String(Date.now()), title: pTitle, body: pBody }, ...prompts];
    setPrompts(next);
    localStorage.setItem("tanami_studio_prompts", JSON.stringify(next));
    window.dispatchEvent(new Event("tanami:cloud-push"));
    setPTitle(""); setPBody("");
  };

  const removePrompt = (id: string) => {
    const next = prompts.filter((x) => x.id !== id);
    setPrompts(next);
    localStorage.setItem("tanami_studio_prompts", JSON.stringify(next));
    window.dispatchEvent(new Event("tanami:cloud-push"));
  };
  if (slug === "custom-os-builder") {
    const items = [
      { id: "crm", label: "מערכת CRM ומעקב פניות (Auto-Sync)", save: 350 },
      { id: "ledger", label: "יומן הנה״ח 2026 ומספרי הקצאה", save: 450 },
      { id: "rights", label: "מרכז זכויות, רשויות ותבניות מוכנות", save: 400 },
      { id: "marketing", label: "סטודיו שיווק אורגני ומחולל תוכן", save: 300 },
    ];
    const selected = items.filter((i) => osMods[i.id]);
    const monthlySave = selected.reduce((s, i) => s + i.save, 0);
    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-lg font-extrabold text-white flex items-center gap-2"><Layers className="w-5 h-5 text-amber-400" /> הרכב את המשרד האחורי שלך</h3>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300">חיסכון חודשי משוער: ₪{monthlySave.toLocaleString()}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {items.map((m) => (
              <label key={m.id} className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900 border border-slate-800 cursor-pointer hover:border-sky-500/40">
                <span className="text-xs sm:text-sm text-slate-200 font-medium">{m.label}</span>
                <input type="checkbox" checked={Boolean(osMods[m.id])} onChange={() => setOsMods({ ...osMods, [m.id]: !osMods[m.id] })} className="accent-emerald-500 w-4 h-4" />
              </label>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <button type="button" onClick={() => { window.dispatchEvent(new CustomEvent("tanami:select-platform", { detail: `משרד אחורי מותאם (${selected.map((x) => x.label).join(", ")})` })); document.getElementById("studio-brief-form")?.scrollIntoView({ behavior: "smooth" }); }} className="px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-bold">
              שלח מפרט זה להקמה מותאמת ←
            </button>
            <Link href="/dashboard" className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 text-sm font-bold">
              התנסה בסביבת המשתמש החיה
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (slug === "smartform-ai") {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-lg font-extrabold text-white flex items-center gap-2"><FileCheck2 className="w-5 h-5 text-sky-400" /> מחולל קורות חיים ומסמכים בעברית (RTL)</h3>
            <Link href="/dashboard" className="text-xs text-emerald-400 hover:underline font-bold">מעבר למרכז הזכויות והטפסים הממשלתיים ←</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input value={cvName} onChange={(e) => setCvName(e.target.value)} placeholder="שם מלא" className="bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white" />
            <input value={cvRole} onChange={(e) => setCvRole(e.target.value)} placeholder="תפקיד מבוקש / התמחות" className="bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white" />
            <input value={cvContact} onChange={(e) => setCvContact(e.target.value)} placeholder="טלפון • אימייל • עיר מגורים" className="sm:col-span-2 bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white" />
            <textarea rows={2} value={cvSummary} onChange={(e) => setCvSummary(e.target.value)} placeholder="תקציר מקצועי קצר..." className="sm:col-span-2 bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white" />
            <textarea rows={3} value={cvExp} onChange={(e) => setCvExp(e.target.value)} placeholder="ניסיון תעסוקתי והשכלה..." className="sm:col-span-2 bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white" />
          </div>
          {(cvName || cvRole) && (
            <div className="bg-white text-slate-900 rounded-xl p-6 space-y-2 shadow-inner">
              <div className="text-xl font-extrabold">{cvName || "שם המועמד"}</div>
              <div className="text-sm font-bold text-sky-700">{cvRole}</div>
              {cvContact && <div className="text-xs text-slate-600">{cvContact}</div>}
              {cvSummary && <p className="text-xs pt-2 border-t border-slate-200 leading-relaxed">{cvSummary}</p>}
              {cvExp && <p className="text-xs pt-2 whitespace-pre-line leading-relaxed">{cvExp}</p>}
            </div>
          )}
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold">
            <Printer className="w-4 h-4" /> שמור והדפס כ-PDF נקי
          </button>
        </div>
      </div>
    );
  }
  if (slug === "proofcraft-os") {
    const cleanBase = utmBase.trim() || "https://tanami360.com";
    const sep = cleanBase.includes("?") ? "&" : "?";
    const smartLink = `${cleanBase}${sep}utm_source=${encodeURIComponent(utmSource)}&utm_medium=social&utm_campaign=${encodeURIComponent(utmCampaign)}`;
    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-6 space-y-4">
          <h3 className="text-lg font-extrabold text-white flex items-center gap-2"><Link2 className="w-5 h-5 text-emerald-400" /> מחולל קישורים חכמים ומדידים (UTM Builder)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input value={utmBase} onChange={(e) => setUtmBase(e.target.value)} placeholder="כתובת יעד (URL)" className="bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white" />
            <select value={utmSource} onChange={(e) => setUtmSource(e.target.value)} className="bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white">
              <option value="whatsapp">מקור: WhatsApp</option>
              <option value="linkedin">מקור: LinkedIn</option>
              <option value="facebook">מקור: Facebook</option>
              <option value="email">מקור: Email / Newsletter</option>
            </select>
            <input value={utmCampaign} onChange={(e) => setUtmCampaign(e.target.value)} placeholder="שם קמפיין" className="bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white" />
          </div>
          <div className="flex items-center justify-between gap-2 bg-slate-900 border border-slate-700 rounded-xl p-3">
            <code dir="ltr" className="text-xs text-sky-300 truncate">{smartLink}</code>
            <button type="button" onClick={() => copyStr("utm", smartLink)} className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-bold">
              {copied === "utm" ? <><Check className="w-3.5 h-3.5" /> הועתק</> : <><Copy className="w-3.5 h-3.5" /> העתק קישור</>}
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-6 space-y-4">
          <h3 className="text-lg font-extrabold text-white flex items-center gap-2"><Sparkles className="w-5 h-5 text-amber-400" /> כספת פרומפטים הנדסית (Prompt Vault • Auto-Sync)</h3>
          <form onSubmit={addPrompt} className="space-y-2.5">
            <input required value={pTitle} onChange={(e) => setPTitle(e.target.value)} placeholder="שם הפרומפט (לדוגמה: כתיבת דף מכירה ממיר)" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white" />
            <textarea required rows={2} value={pBody} onChange={(e) => setPBody(e.target.value)} placeholder="תוכן הפרומפט המלא..." className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white" />
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"><Plus className="w-3.5 h-3.5" /> שמור בכספת</button>
          </form>
          <div className="space-y-2">
            {prompts.map((pr) => (
              <div key={pr.id} className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex items-start justify-between gap-3">
                <div>
                  <div className="font-bold text-white text-xs">{pr.title}</div>
                  <p className="text-xs text-slate-400 mt-1">{pr.body}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button type="button" onClick={() => copyStr(pr.id, pr.body)} className="p-1.5 rounded-lg bg-slate-800 text-sky-300 hover:bg-slate-700">{copied === pr.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}</button>
                  <button type="button" onClick={() => removePrompt(pr.id)} className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const briefText = `=== מסמך אפיון הנדסי (Tanami360 Smart Context) ===\nרעיון המוצר: ${bIdea || "[הזן רעיון]"}\nקהל יעד: ${bAudience || "[הזן קהל יעד]"}\nפיצ׳רי ליבה: ${bFeatures || "[הזן פיצ׳רים]"}\nסטנדרט טכני: Next.js + Tailwind RTL + Supabase RLS + Security Headers`;
  return (
    <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-6 space-y-4">
      <h3 className="text-lg font-extrabold text-white flex items-center gap-2"><Cpu className="w-5 h-5 text-sky-400" /> מחולל אפיון פרויקט ו-Smart Context Packager</h3>
      <p className="text-xs text-slate-400">הגדר 3 נתוני ליבה וקבל מסמך אפיון מובנה מוכן להעתקה ל-AI או לשליחה לפיתוח בסטודיו:</p>
      <input value={bIdea} onChange={(e) => setBIdea(e.target.value)} placeholder="מה הרעיון / הבעיה שהמוצר פותר?" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white" />
      <input value={bAudience} onChange={(e) => setBAudience(e.target.value)} placeholder="מי קהל היעד המדויק?" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white" />
      <textarea rows={2} value={bFeatures} onChange={(e) => setBFeatures(e.target.value)} placeholder="3–4 פעולות מרכזיות שהמשתמש מבצע במערכת..." className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white" />
      <pre dir="rtl" className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-xs text-slate-200 whitespace-pre-wrap">{briefText}</pre>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => copyStr("brief", briefText)} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 text-white text-xs font-bold">
          {copied === "brief" ? <><Check className="w-3.5 h-3.5" /> הועתק ללוח</> : <><Copy className="w-3.5 h-3.5" /> העתק אפיון מוכן</>}
        </button>
        <button type="button" onClick={() => { window.dispatchEvent(new CustomEvent("tanami:select-platform", { detail: briefText })); document.getElementById("studio-brief-form")?.scrollIntoView({ behavior: "smooth" }); }} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">
          <span>שלח אפיון זה להצעת מחיר</span><ArrowLeft className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
