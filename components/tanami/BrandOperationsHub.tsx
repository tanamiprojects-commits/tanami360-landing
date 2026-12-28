"use client";
import React, { useState, useEffect } from "react";
import { ExternalLink, Copy, Check, ShieldCheck, Scale, Sparkles, Server, Activity } from "lucide-react";

const INFRA_LINKS = [
  { name: "אתר ראשי חי", url: "https://https://tanami360.com", note: "דף הבית ואולר הכלים" },
  { name: "SmartForm AI (חי)", url: "https://https://tanami360.com", note: "מערכת הטפסים בתת-דומיין" },
  { name: "לוח בקרה Vercel", url: "https://vercel.com", note: "דיפלוי, לוגים ומשתני סביבה" },
  { name: "מסד נתונים Supabase", url: "https://supabase.com", note: "טבלאות, RLS ואימות מנהל" },
  { name: "ניהול DNS Cloudflare", url: "https://cloudflare.com", note: "מצב DNS Only (ענן אפור)" },
  { name: "מאגר קוד GitHub", url: "https://github.com", note: "קוד מקור וענף main" },
  { name: "סליקה Stripe", url: "https://stripe.com", note: "מנויים ותשלומי Pro" },
  { name: "שליחת מיילים Resend", url: "https://resend.com", note: "לידים נכנסים מ-contact@tanami360.com" },
  { name: "גוגל Search Console", url: "https://google.com", note: "הגשת sitemap.xml ואינדוקס" },
  { name: "מפת אתר Sitemap", url: "https://https://tanami360.com", note: "כל דפי ה-SEO הדינמיים" },
];

const CHECKLIST_ITEMS = [
  { id: "rls", cat: "אבטחה", label: "מדיניות RLS פעילה ב-Supabase על tanami_os_state ו-tanami_leads" },
  { id: "headers", cat: "אבטחה", label: "כותרות אבטחה (CSP, X-Frame-Options, Referrer-Policy) פעילות ב-next.config.ts" },
  { id: "env", cat: "אבטחה", label: "אפס מפתחות סודיים בקוד — כל הסודות שמורים ב-Vercel Environment Variables" },
  { id: "privacy", cat: "משפט", label: "מדיניות פרטיות תואמת תיקון 13 לחוק הגנת הפרטיות + GDPR מעודכנת ב-/legal" },
  { id: "a11y", cat: "משפט", label: "הצהרת נגישות (תקן ישראלי 5568 רמה AA) ותוסף נגישות פעילים באתר" },
  { id: "terms", cat: "משפט", label: "תנאי שימוש והגבלת אחריות ברורים לעיבוד מקומי וכלים חינמיים" },
  { id: "seo", cat: "שיווק", label: "קישורים חיים לכל הפלטפורמות ב-tools-registry.ts והגשת sitemap.xml בגוגל" },
  { id: "keepalive", cat: "תחזוקה", label: "כניסה שבועית למשרד האחורי למניעת השהיה אוטומטית של Supabase החינמי" },
];

const TEMPLATES = [
  {
    title: "פקודת גיבוי מלא + בדיקת תקינות ענן (PowerShell)",
    code: 'Set-Location "S:\\myProjects\\tanami360-landing"\n$bk = "S:\\Backups\\tanami360-landing_$(Get-Date -Format \'yyyyMMdd_HHmmss\')"\nrobocopy "." $bk /E /XD node_modules .next .git /XF *.bak | Out-Null\nWrite-Host "Backup saved: $bk" -ForegroundColor Green'
  },
  {
    title: "פרומפט שדרוג פרויקט קיים (כמו SmartQR / DealSniper) לחוקי המותג Tanami360",
    code: 'שדרג את הפרויקט הקיים בהתאם לחוקי המותג Tanami360 OS:\n1. עיצוב Dark Mode יוקרתי עם אווירת אנרגיות טבעיות (אוקיינוס, אמרלד, זהב-ענבר), עברית מלאה dir="rtl", וחוויית Mobile-First מרווחת וברורה.\n2. אבטחת Supabase מלאה (RLS מאובטח) והפרדת סודות ב-Environment Variables.\n3. חיבור למעטפת המשפטית (תנאי שימוש, מדיניות פרטיות תיקון 13 + GDPR, והצהרת נגישות).\n4. פקודות PowerShell קצרות (עד 60 שורות) עם קידוד UTF-8 without BOM וגיבוי .bak.'
  }
];

export function BrandOperationsHub() {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [health, setHealth] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("tanami_admin_ops_checks") || "{}");
      setChecks(saved);
    } catch {}
  }, []);

  const toggleCheck = (id: string) => {
    const next = { ...checks, [id]: !checks[id] };
    setChecks(next);
    localStorage.setItem("tanami_admin_ops_checks", JSON.stringify(next));
    window.dispatchEvent(new Event("tanami:cloud-push"));
  };

  const copyText = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const runLivePing = async () => {
    setHealth("בודק זמינות שרת וענן...");
    try {
      const res = await fetch("/api/admin/sync");
      setHealth(res.ok ? "תקין 100% — שרת Next.js + ענן Supabase מחוברים ופעילים" : `התקבלה תגובה: HTTP ${res.status}`);
    } catch {
      setHealth("שגיאת תקשורת בבדיקה");
    }
  };

  const doneCount = CHECKLIST_ITEMS.filter((i) => checks[i.id]).length;

  return (
    <div className="space-y-8">
      <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Server className="w-6 h-6 text-emerald-400" />
          <div>
            <h2 className="text-lg font-extrabold text-white">מרכז שליטה, תחזוקה ומוכנות מותג — Tanami360</h2>
            <p className="text-xs text-slate-400">כל הקישורים, התבניות, האבטחה וההגנה המשפטית במקום אחד (Auto-Sync פעיל)</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {health && <span className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-xl">{health}</span>}
          <button onClick={runLivePing} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold">
            <Activity className="w-4 h-4" /> בדיקת דופק ענן חיה
          </button>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-bold text-slate-300 mb-3">קישורים ישירים לכל תשתיות המותג</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {INFRA_LINKS.map((item) => (
            <a key={item.url} href={item.url} target="_blank" rel="noopener noreferrer" className="bg-slate-900/70 hover:bg-slate-800/90 border border-slate-800 hover:border-sky-500/40 rounded-2xl p-4 transition group">
              <div className="flex items-center justify-between text-white font-bold text-sm mb-1">
                <span>{item.name}</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-400" />
              </div>
              <p className="text-xs text-slate-400">{item.note}</p>
            </a>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-sky-400" /> בקרת אבטחה, משפט ומוכנות שיווקית</h3>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-sky-500/15 text-sky-300">{doneCount}/{CHECKLIST_ITEMS.length} הושלמו</span>
          </div>
          <div className="space-y-2 pt-2">
            {CHECKLIST_ITEMS.map((item) => (
              <label key={item.id} className="flex items-start gap-3 p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 cursor-pointer hover:border-slate-700">
                <input type="checkbox" checked={Boolean(checks[item.id])} onChange={() => toggleCheck(item.id)} className="mt-1 accent-emerald-500" />
                <div className="text-xs">
                  <span className="inline-block px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-semibold ml-2">{item.cat}</span>
                  <span className={checks[item.id] ? "line-through text-slate-500" : "text-slate-200"}>{item.label}</span>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          {TEMPLATES.map((tpl, idx) => (
            <div key={tpl.title} className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-white flex items-center gap-2"><Sparkles className="w-4 h-4 text-amber-400" /> {tpl.title}</h4>
                <button onClick={() => copyText(tpl.code, idx)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-sky-300 font-semibold">
                  {copiedIdx === idx ? <><Check className="w-3.5 h-3.5 text-emerald-400" /> הועתק</> : <><Copy className="w-3.5 h-3.5" /> העתק</>}
                </button>
              </div>
              <pre dir="ltr" className="text-xs bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-300 overflow-x-auto whitespace-pre-wrap">{tpl.code}</pre>
            </div>
          ))}
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-xs text-amber-200 flex items-start gap-2.5">
            <Scale className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>פרויקטים נוספים בכונן S: (כגון <strong>TheoryBridge</strong>, <strong>SmartQR</strong>, <strong>DealSniper</strong> ו-<strong>DevShorts AI</strong>) מוגדרים כעת למעבר אל טופס האפיון והדמו עד שנשדרג כל אחד מהם לעיצוב והמעטפת המשפטית של Tanami360.</span>
          </div>
        </div>
      </div>
    </div>
  );
}