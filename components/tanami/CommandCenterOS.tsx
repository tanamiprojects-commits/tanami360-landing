"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutGrid, Briefcase, Sun, KeyRound, BookOpen, FileText,
  ExternalLink, Copy, Check, Plus, Trash2, Save, ShieldCheck, ArrowUpLeft, Sparkles
} from "lucide-react";

interface SeoGuideItem {
  id: string;
  title: string;
  summary: string;
  content: string;
  ctaText: string;
  ctaHref: string;
}

interface IntegrationVaultState {
  ga4MeasurementId: string;
  resendApiKeyMasked: string;
  stripeCheckoutLink: string;
  whatsappPhoneId: string;
  aiProviderKeyMasked: string;
  whiteLabelBrandName: string;
  whiteLabelTagline: string;
  whiteLabelPhone: string;
  whiteLabelEmail: string;
}

const DEFAULT_VAULT: IntegrationVaultState = {
  ga4MeasurementId: "",
  resendApiKeyMasked: "",
  stripeCheckoutLink: "",
  whatsappPhoneId: "",
  aiProviderKeyMasked: "",
  whiteLabelBrandName: "Tanami360 Studio",
  whiteLabelTagline: "מערכת הפעלה עסקית וכלי עבודה חכמים בענן",
  whiteLabelPhone: "050-609-4445",
  whiteLabelEmail: "contact@tanami360.com",
};

const READY_TEMPLATES = [
  {
    id: "tpl-quote",
    category: "עסקי ולקוחות",
    title: "הצעת מחיר ואפיון מערכת B2B (עוסק פטור)",
    body: "שלום [שם הלקוח],\nבהמשך לשיחתנו, להלן סיכום האפיון והצעת המחיר לבניית המערכת:\n1. אפיון מלא, עיצוב ממשק עברית (RTL) ופיתוח מקצה לקצה.\n2. אבטחת מידע מלאה, גיבויים והדרכה אישית.\n3. לוח זמנים: [מספר] ימי עסקים.\nעלות הפרויקט: [סכום] ₪ (עוסק פטור — המחיר סופי ופטור ממע״מ).\nבברכה,\nTanami360 Studio · Tanami360 Studio",
  },
  {
    id: "tpl-gov",
    category: "גורמים רשמיים ורשויות",
    title: "מכתב פנייה רשמי לרשות המיסים / ביטוח לאומי / בנק",
    body: "לכבוד: [שם הגורם הרשמי / מחלקה]\nהנדון: [נושא הפנייה] · מספר תיק / ת״ז: [מספר]\n\nשלום רב,\nמצורפים בזאת המסמכים המאומתים הנדרשים לצורך [פירוט הבקשה].\nאשמח לאישור קבלה ועדכון בכתב לכתובת הדוא״ל contact@tanami360.com או בטלפון 050-609-4445.\n\nבכבוד רב,\nTanami360 Studio",
  },
  {
    id: "tpl-collect",
    category: "כספים וגבייה",
    title: "הודעת תזכורת נעימה לתשלום והפקת קבלה",
    body: "היי [שם הלקוח],\nשמח לעדכן שהשלב הנוכחי בפרויקט הושלם ומוכן עבורך.\nמצורף קישור להסדרת התשלום: [קישור סליקה / העברה].\nמיד עם קליטת התשלום תופק עבורך קבלת עוסק פטור רשמית למייל.\nתודה רבה!",
  },
  {
    id: "tpl-support",
    category: "שירות ותמיכה",
    title: "מענה מקצועי לפניית משתמש / ליד חדש",
    body: "שלום [שם הפונה],\nתודה שפנית ל-Tanami360 Studio! קיבלתי את פרטי הפנייה שלך.\nאשמח לקיים שיחת אפיון קצרה (15 דקות) כדי להבין את הצורך המדויק ולהתאים לך פתרון.\nמתי נוח לך לדבר היום או מחר?\nעמנואל · 050-609-4445",
  },
];

const INTEGRATIONS_CATALOG = [
  {
    key: "stripeCheckoutLink" as const,
    name: "Stripe / סליקה חיצונית (תשלומים ומנויים)",
    desc: "מאפשר גביית תשלומים אוטומטית עבור מסלולי Pro או מקדמות פרויקטים ללא שינוי קוד.",
    guideUrl: "https://stripe.com",
    guideLabel: "יצירת Payment Link ב-Stripe ↗",
    placeholder: "https://stripe.com...",
  },
  {
    key: "ga4MeasurementId" as const,
    name: "Google Analytics 4 (מדידת תנועה והמרות)",
    desc: "מעקב בזמן אמת אחרי כמות הגולשים, מקורות התנועה והכלים הפופולריים ביותר.",
    guideUrl: "https://google.com",
    guideLabel: "הפקת מזהה G-XXXX ב-Google Analytics ↗",
    placeholder: "G-XXXXXXXXXX",
  },
  {
    key: "resendApiKeyMasked" as const,
    name: "Resend Email API (שליחת מיילים אוטומטית)",
    desc: "שליחת אישורי קבלה, סיכומי אפיון והתראות לידים ישירות לתיבת המייל העסקית.",
    guideUrl: "https://resend.com",
    guideLabel: "הפקת מפתח API ב-Resend ↗",
    placeholder: "re_xxxxxxxxxxxxxxxx",
  },
  {
    key: "whatsappPhoneId" as const,
    name: "WhatsApp Cloud API / קישור מהיר",
    desc: "חיבור הודעות וואטסאפ עסקיות אוטומטיות ללקוחות ולידים נכנסים.",
    guideUrl: "https://facebook.com",
    guideLabel: "פתיחת אפליקציית WhatsApp ב-Meta ↗",
    placeholder: "972506094445",
  },
];

export default function CommandCenterOS() {
  const [mode, setMode] = useState<"daily" | "business" | "cms" | "integrations">("daily");
  const [cachedPayload, setCachedPayload] = useState<Record<string, unknown>>({});
  const [guides, setGuides] = useState<SeoGuideItem[]>([]);
  const [vault, setVault] = useState<IntegrationVaultState>(DEFAULT_VAULT);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [gTitle, setGTitle] = useState("");
  const [gSummary, setGSummary] = useState("");
  const [gContent, setGContent] = useState("");
  const [gCtaText, setGCtaText] = useState("מעבר לכלי הרלוונטי באתר");
  const [gCtaHref, setGCtaHref] = useState("/smartform");

  useEffect(() => {
    fetch("/api/admin/sync")
      .then((r) => r.json())
      .then((d) => {
        const p = d?.payload || {};
        setCachedPayload(p);
        if (Array.isArray(p.seoGuides)) setGuides(p.seoGuides);
        if (p.privateIntegrationsVault) setVault({ ...DEFAULT_VAULT, ...p.privateIntegrationsVault });
      })
      .catch(() => {});
  }, []);

  const syncAll = async (nextGuides: SeoGuideItem[], nextVault: IntegrationVaultState, msg: string) => {
    setSaving(true);
    setToast(null);
    try {
      const merged = {
        ...cachedPayload,
        seoGuides: nextGuides,
        privateIntegrationsVault: nextVault,
      };
      const res = await fetch("/api/admin/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload: merged }),
      });
      if (res.ok) {
        setCachedPayload(merged);
        setToast(msg);
        setTimeout(() => setToast(null), 4000);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAddGuide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gTitle.trim() || !gContent.trim()) return;
    const item: SeoGuideItem = {
      id: `guide_${Date.now()}`,
      title: gTitle.trim(),
      summary: gSummary.trim() || gTitle.trim(),
      content: gContent.trim(),
      ctaText: gCtaText.trim() || "פתיחת הכלי באתר",
      ctaHref: gCtaHref,
    };
    const next = [item, ...guides];
    setGuides(next);
    setGTitle("");
    setGSummary("");
    setGContent("");
    await syncAll(next, vault, "המדריך פורסם וסונכרן מיד לעמוד /guides באתר!");
  };

  const handleDeleteGuide = async (id: string) => {
    const next = guides.filter((g) => g.id !== id);
    setGuides(next);
    await syncAll(next, vault, "המדריך הוסר והסנכרון עודכן בענן.");
  };

  const copyTemplate = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2200);
  };

  return (
    <>
      <div className="mb-5 rounded-2xl overflow-hidden border border-sky-500/25 bg-slate-900/90 flex flex-col sm:flex-row items-center gap-4 p-4">
        <img src="/brand/module-admin.webp" alt="Tanami360 Command Center" className="w-full sm:w-44 h-24 rounded-xl object-cover border border-slate-800 shrink-0" />
        <div className="space-y-1 text-right">
          <div className="text-xs font-bold text-sky-400">Tanami360 BackOffice OS • מרכז שליטה וצמיחה</div>
          <div className="text-base font-extrabold text-white">ניהול תשתיות, תבניות מותג, מפתחות אינטגרציה וביקורות</div>
          <p className="text-xs text-slate-400">כל פעולה מלווה בחיווי צלילי וויזואלי מאומת (ניתנת להשתקה מלאה מסרגל הניווט העליון).</p>
        </div>
      </div>
    <div dir="rtl" className="space-y-6 text-slate-100">
      {/* סרגל פיקוד עליון בסגנון Windows Workspace OS */}
      <div className="rounded-3xl bg-gradient-to-l from-slate-900 via-slate-900 to-sky-950/50 border border-sky-500/30 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30 mb-2">
            <LayoutGrid className="w-3.5 h-3.5" /> Tanami360 Workspace OS · מרכז פיקוד, תוכן ואינטגרציות
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">שולחן עבודה מרכזי לניהול יומיומי, עסקי ומוצרי (No-Code)</h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            הפרדה ברורה בין פעולות שגרה יומיומיות להתנהלות עסקית ורשמית, פרסום מדריכים חיים לאתר וניהול מפתחות עתידיים ללא שינוי קוד.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setMode("daily")} className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition ${mode === "daily" ? "bg-sky-600 text-white" : "bg-slate-950 text-slate-300 border border-slate-800"}`}>
            <Sun className="w-4 h-4" /> שגרה יומיומית וכלים
          </button>
          <button type="button" onClick={() => setMode("business")} className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition ${mode === "business" ? "bg-emerald-600 text-white" : "bg-slate-950 text-emerald-300 border border-emerald-500/30"}`}>
            <Briefcase className="w-4 h-4" /> מסמכים עסקיים ורשמיים
          </button>
          <button type="button" onClick={() => setMode("cms")} className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition ${mode === "cms" ? "bg-indigo-600 text-white" : "bg-slate-950 text-indigo-300 border border-indigo-500/30"}`}>
            <BookOpen className="w-4 h-4" /> עורך מדריכים חי (/guides)
          </button>
          <button type="button" onClick={() => setMode("integrations")} className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition ${mode === "integrations" ? "bg-amber-500 text-slate-950" : "bg-slate-950 text-amber-300 border border-amber-500/30"}`}>
            <KeyRound className="w-4 h-4" /> מפתחות, סודות ומיתוג לקוח
          </button>
        </div>
      </div>

      {toast && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs sm:text-sm font-bold flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* 1. מצב שגרה יומיומית ומשגרי כלים חכמים */}
      {mode === "daily" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { title: "מילוי טפסים וחתימה (SmartForm AI)", desc: "עבודה יומיומית על טפסי PDF, קורות חיים ומרכז זכויות.", href: "/smartform", badge: "עיבוד מקומי" },
            { title: "כספת מוצפנת והנדסת הקשר (ProofCraft)", desc: "גישה לסיסמאות שמורות, ספריית פרומפטים ותיק קישורים.", href: "/proofcraft", badge: "AES-256" },
            { title: "אולר כלי PDF, תמונות ווידאו", desc: "איחוד מסמכים, הקטנת קבצים ודחיסת מדיה בשניות.", href: "/tools", badge: "ללא שרת" },
            { title: "תצוגת האזור האישי של המשתמשים", desc: "בדיקת חוויית המשתמש היומיומית והמשימות באתר.", href: "/dashboard", badge: "User View" },
            { title: "מרכז הידע והמדריכים החי", desc: "צפייה במדריכי ה-SEO המפורסמים לגולשים.", href: "/guides", badge: "SEO Live" },
            { title: "עמוד תמחור ומסלולים (B2B)", desc: "צפייה במחירים ובכפתורי הסליקה המסונכרנים.", href: "/pricing", badge: "Synced" },
          ].map((app) => (
            <Link key={app.href} href={app.href} className="rounded-2xl bg-slate-900/85 border border-slate-800 hover:border-sky-500/40 p-5 flex flex-col justify-between space-y-3 transition group">
              <div className="space-y-2">
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/25">
                  {app.badge}
                </span>
                <h3 className="text-base font-extrabold text-white group-hover:text-sky-300 transition">{app.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{app.desc}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-400 pt-2">
                <span>הפעלת הכלי</span>
                <ArrowUpLeft className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      )}

      {/* 2. ספריית מסמכים ותכנים מוכנים לעסקים ולגורמים רשמיים */}
      {mode === "business" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {READY_TEMPLATES.map((tpl) => (
            <div key={tpl.id} className="rounded-2xl bg-slate-900/85 border border-slate-800 p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                  {tpl.category}
                </span>
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-400 shrink-0" /> {tpl.title}
                </h3>
                <pre className="whitespace-pre-wrap text-xs text-slate-200 bg-slate-950 p-3.5 rounded-xl border border-slate-800 font-sans leading-relaxed max-h-44 overflow-y-auto">
                  {tpl.body}
                </pre>
              </div>
              <button
                type="button"
                onClick={() => copyTemplate(tpl.id, tpl.body)}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition"
              >
                {copiedId === tpl.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedId === tpl.id ? "הנוסח הועתק ללוח — מוכן להדבקה ושליחה!" : "העתקת נוסח מוכן לשימוש"}</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 3. עורך מדריכי SEO ותכנים חיים לעמוד /guides */}
      {mode === "cms" && (
        <div className="space-y-6">
          <form onSubmit={handleAddGuide} className="rounded-3xl bg-slate-900/85 border border-indigo-500/30 p-6 space-y-4">
            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" /> פרסום מדריך SEO חדש לאתר (מתעדכן מיד ב-/guides)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" required value={gTitle} onChange={(e) => setGTitle(e.target.value)} placeholder="כותרת המדריך (לדוגמה: איך להפיק קבלת עוסק פטור) *" className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white" />
              <input type="text" value={gSummary} onChange={(e) => setGSummary(e.target.value)} placeholder="תקציר קצר לתוצאות חיפוש" className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white" />
            </div>
            <textarea rows={3} required value={gContent} onChange={(e) => setGContent(e.target.value)} placeholder="תוכן המדריך המלא בעברית *" className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" value={gCtaText} onChange={(e) => setGCtaText(e.target.value)} placeholder="טקסט כפתור הנעה לפעולה" className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white" />
              <select value={gCtaHref} onChange={(e) => setGCtaHref(e.target.value)} className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white">
                <option value="/smartform">הפניה ל-SmartForm AI (/smartform)</option>
                <option value="/proofcraft">הפניה ל-ProofCraft OS (/proofcraft)</option>
                <option value="/tools">הפניה לאולר הכלים (/tools)</option>
                <option value="/#studio-services">הפניה לטופס אפיון B2B</option>
              </select>
            </div>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold">
              <Plus className="w-4 h-4" />
              <span>{saving ? "מפרסם לענן..." : "פרסום מיידי לעמוד המדריכים"}</span>
            </button>
          </form>

          {guides.length > 0 && (
            <div className="space-y-3 max-h-96 overflow-y-auto pl-1">
              <h4 className="text-sm font-bold text-slate-300">מדריכים מותאמים שפורסמו מהאדמין ({guides.length}):</h4>
              {guides.map((g) => (
                <div key={g.id} className="rounded-2xl bg-slate-900/70 border border-slate-800 p-4 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-bold text-white">{g.title}</div>
                    <div className="text-xs text-slate-400">{g.summary}</div>
                  </div>
                  <button type="button" onClick={() => handleDeleteGuide(g.id)} className="text-slate-400 hover:text-rose-400 p-1" aria-label="מחק מדריך">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4. כספת אינטגרציות, טוקנים עתידיים והגדרות White-Label למכירה ללקוחות */}
      {mode === "integrations" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {INTEGRATIONS_CATALOG.map((item) => (
              <div key={item.key} className="rounded-2xl bg-slate-900/85 border border-slate-800 p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-white">{item.name}</span>
                  <a href={item.guideUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300 font-bold shrink-0">
                    <span>{item.guideLabel}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <p className="text-xs text-slate-400">{item.desc}</p>
                <input
                  type="text"
                  dir="ltr"
                  value={vault[item.key]}
                  onChange={(e) => setVault({ ...vault, [item.key]: e.target.value })}
                  placeholder={item.placeholder}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono"
                />
              </div>
            ))}
          </div>

          <div className="rounded-3xl bg-slate-900/85 border border-amber-500/30 p-6 space-y-4">
            <h3 className="text-base font-extrabold text-white">ערכת מיתוג ומכירה ללקוחות (White-Label OS Kit)</h3>
            <p className="text-xs text-slate-300">
              הכנה מלאה לשכפול ומכירת מערכת ההפעלה ללקוח עסקי חדש — הגדרת פרטי העסק של הלקוח במקום אחד.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input type="text" value={vault.whiteLabelBrandName} onChange={(e) => setVault({ ...vault, whiteLabelBrandName: e.target.value })} placeholder="שם המותג / העסק" className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white" />
              <input type="text" value={vault.whiteLabelTagline} onChange={(e) => setVault({ ...vault, whiteLabelTagline: e.target.value })} placeholder="סלוגן ראשי" className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white" />
              <input type="text" value={vault.whiteLabelPhone} onChange={(e) => setVault({ ...vault, whiteLabelPhone: e.target.value })} placeholder="טלפון עסקי" className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white" />
              <input type="email" dir="ltr" value={vault.whiteLabelEmail} onChange={(e) => setVault({ ...vault, whiteLabelEmail: e.target.value })} placeholder="אימייל עסקי" className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white" />
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => syncAll(guides, vault, "הגדרות האינטגרציות, הטוקנים וערכת ה-White-Label נשמרו תחת הרשאות מנהל!")}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm transition"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "שומר בכספת האדמין..." : "שמירת מפתחות, אינטגרציות והגדרות מיתוג לענן"}</span>
          </button>
        </div>
      )}
    </div>
    </>
  );
}