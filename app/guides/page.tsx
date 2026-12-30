"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, ArrowLeft, ShieldCheck, FileText, Search } from "lucide-react";
import { StudioTopBar, StudioLegalFooter } from "@/components/tanami/StudioChrome";
import { LiveBrandFeedAndCommunity } from "@/components/tanami/LiveBrandPublicWidgets";

interface SeoGuide {
  id: string;
  category: "My-Vault וארגון הבית" | "PDF וטפסים בעברית" | "אבטחה וניהול עסקי";
  title: string;
  summary: string;
  content: string;
  ctaText: string;
  ctaHref: string;
}

const DEFAULT_GUIDES: SeoGuide[] = [
  {
    id: "g_never_lose_things",
    category: "My-Vault וארגון הבית",
    title: "איך לא לאבד דברים בבית: שיטת המיפוי החזותי ב-3 דקות עם My-Vault",
    summary: "כך תתעדו דרכונים, מפתחות רזרביים, תעודות אחריות וחפצים עונתיים עם צילום מהיר ומיקום מדויק — ותמצאו הכל בשנייה.",
    content: "רוב החפצים שאנחנו מאבדים בבית לא באמת נעלמו — הם פשוט הונחו במגירה או בארון ושכחנו איפה. בשיטת המיפוי של My-Vault מבית Tanami360 מצלמים את הפריט ואת המדף בו הוא נמצא, מוסיפים תגיות כמו ׳דרכון׳ או ׳חירום׳, ובכל רגע מחפשים ומקבלים מיקום ותמונה מיידית.",
    ctaText: "פתיחת My-Vault לארגון הבית בחינם",
    ctaHref: "/vault",
  },
  {
    id: "g_organize_docs_items",
    category: "My-Vault וארגון הבית",
    title: "איך לארגן חפצים ומסמכים משפחתיים לקראת נסיעה, מעבר דירה או מקרה חירום",
    summary: "רשימת תיוג מעשית לארגון תעודות לידה, פוליסות ביטוח, חוזי שכירות וקודי גישה בכספת משפחתית מסונכרנת.",
    content: "כאשר בני המשפחה צריכים דרכון, פוליסת ביטוח דירה או מפתח רזרבי ברגע אמת, חיפוש בארונות מבזבז זמן יקר. בעזרת חלוקה לקטגוריות (מסמכים, מפתחות, רפואה, רכב) ושיתוף משפחתי בענן ב-My-Vault Pro, כל בן משפחה מורשה רואה היכן שמור כל פריט מכל טלפון.",
    ctaText: "התחלת ארגון המסמכים והחפצים ב-My-Vault",
    ctaHref: "/vault",
  },
  {
    id: "g_myvault_practical_uses",
    category: "My-Vault וארגון הבית",
    title: "7 שימושים מעשיים ב-My-Vault: משיתוף קוד אינטרקום לטכנאי ועד שמירת מפתחות חירום",
    summary: "איך לשלוח לבעל מקצוע או שליח קוד כניסה ומיקום מפתח עם תוקף זמן אוטומטי — בלי להשאיר הודעות חשופות.",
    content: "במקום לכתוב קודי כניסה ומיקומי מפתחות בהודעות טקסט אקראיות, לשונית השיתוף החכם ב-My-Vault מאפשרת ליצור כרטיס גישה מוגבל בזמן (שעה, 24 שעות או שבוע) ולהעתיק הודעה מסודרת ל-WhatsApp בלחיצת כפתור.",
    ctaText: "נסה את מרכז השיתוף החכם ב-My-Vault",
    ctaHref: "/vault",
  },
  {
    id: "g_free_pdf_hebrew",
    category: "PDF וטפסים בעברית",
    title: "כלים חינמיים לעיבוד PDF בעברית: איחוד, פיצול והקטנת קבצים בלי להעלות לשרת",
    summary: "למה אסור להעלות חוזים, תלושי שכר וצילומי ת״ז לאתרים זרים בחו״ל, ואיך מבצעים הכל מקומית בדפדפן.",
    content: "רוב אתרי ה-PDF החינמיים מעלים את הקבצים הרגישים שלך לשרת מרוחק. בסטודיו הכלים המקומי של Tanami360 כל העיבוד מתבצע 100% בזיכרון הדפדפן (Client-Side) בעברית מלאה: איחוד מסמכים, חילוץ עמודים ודחיסת משקל תמונות ל-WebP באפס חשיפה.",
    ctaText: "מעבר לכלי ה-PDF החינמיים בעברית",
    ctaHref: "/tools",
  },
  {
    id: "g_digital_signature_guide",
    category: "PDF וטפסים בעברית",
    title: "איך לחתום על מסמכים דיגיטלית בעברית במחשב או בנייד בלי להדפיס ולסרוק",
    summary: "מדריך מהיר להטמעת חתימה דיגיטלית בכתב יד על קובצי PDF, חוזים והסכמים תוך שמירה על פרטיות מלאה.",
    content: "הדפסה, חתימה בעט וסריקה מחדש פוגעות באיכות המסמך ומבזבזות זמן. בכספת החתימה הדיגיטלית של Tanami360 מעלים כל PDF, מציירים חתימה נקייה על המסך, ממקמים אותה בעמוד המבוקש ומורידים קובץ חתום עם חותמת תאריך וזמן.",
    ctaText: "פתיחת כלי החתימה הדיגיטלית על PDF",
    ctaHref: "/smartform",
  },
  {
    id: "g_101",
    category: "PDF וטפסים בעברית",
    title: "איך למלא ולחתום על טופס 101 אונליין בעברית (RTL) במחשב או בטלפון",
    summary: "מדריך צעד-אחר-צעד למילוי טופס 101 בעברית מימין לשמאל, הוספת חתימה דיגיטלית והורדת PDF מוכן למעסיק.",
    content: "טופס 101 מכיל פרטים רגישים כמו מספר זהות, כתובת ופרטי חשבון בנק. ב-SmartForm AI של Tanami360 הקובץ נשאר מקומית בדפדפן שלך, תומך בהקלדה תקנית בעברית מימין לשמאל (RTL) ומאפשר חתימה והורדה מיידית.",
    ctaText: "מילוי טופס 101 ב-SmartForm AI",
    ctaHref: "/smartform",
  },
  {
    id: "g_vault",
    category: "אבטחה וניהול עסקי",
    title: "איך להגן על הסיסמאות, מפתחות ה-API ונכסי הדיגיטל שלך בשיטת Zero-Knowledge",
    summary: "מדריך להצפנה מקומית בדפדפן (AES-GCM 256-bit), הפרדה לתתי-כספות חכמות וגיבוי מוצפן.",
    content: "שמירת סיסמאות ומפתחות API בקובצי טקסט חשופים מסכנת את העסק. בכספת ה-Zero-Knowledge של Tanami360 ההצפנה מתבצעת בדפדפן באמצעות סיסמת מאסטר וקוד שחזור אישי — ללא גישה לשרת חיצוני.",
    ctaText: "פתיחת הכספת המוצפנת (Zero-Knowledge)",
    ctaHref: "/proofcraft",
  },
  {
    id: "g_secure_share",
    category: "אבטחה וניהול עסקי",
    title: "איך לשתף חוזים, הצעות מחיר וקבצים רגישים עם סיסמה ותוקף זמן מוגבל",
    summary: "מניעת דליפת מסמכים עסקיים במייל וב-WhatsApp באמצעות הגנת סיסמה ותפוגה אוטומטית.",
    content: "כששולחים הצעת מחיר או חוזה רגיש כקובץ מצורף רגיל, אין שליטה מי פותח אותו ומתי. בכספת המסמכים העסקית של Tanami360 ניתן לנעול מסמכים מאחורי PIN וסיסמה ולהגדיר תוקף גישה ברור.",
    ctaText: "מעבר לכספת המסמכים העסקית",
    ctaHref: "/vault",
  },
  {
    id: "g_backoffice",
    category: "אבטחה וניהול עסקי",
    title: "איך מרכזים הצעות מחיר, חוזים וקבלות לעסק קטן ועוסק פטור בישראל במקום אחד",
    summary: "הפקת הצעות מחיר, הסכמי התקשרות ומסמכים עסקיים מעוצבים בעברית עם חתימה דיגיטלית.",
    content: "עצמאים ועסקים קטנים בישראל חוסכים שעות בכל שבוע כשהצעות המחיר, הסכמי העבודה והחתימות מרוכזים במערכת אחת מהירה בעברית ללא סרבול.",
    ctaText: "פתיחת מחולל המסמכים העסקיים",
    ctaHref: "/#studio-services",
  },
];

export default function GuidesPage() {
  const [customGuides, setCustomGuides] = useState<SeoGuide[]>([]);
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<string>("all");

  useEffect(() => {
    fetch("/api/reviews")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.guides)) setCustomGuides(d.guides);
      })
      .catch(() => {});
  }, []);

  const allGuides = [...customGuides, ...DEFAULT_GUIDES].filter((g) => {
    if (cat !== "all" && g.category !== cat) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return g.title.toLowerCase().includes(q) || g.summary.toLowerCase().includes(q) || g.content.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div dir="rtl" className="min-h-screen bg-[#070B14] text-slate-100">
      <StudioTopBar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="border-b border-slate-800 pb-6 space-y-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
            <BookOpen className="w-3.5 h-3.5" /> הבלוג ומרכז הידע של Tanami360
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">מדריכים מעשיים לארגון הבית, My-Vault ועיבוד מסמכים בעברית</h1>
          <p className="text-sm text-slate-400">
            כל מה שצריך לדעת כדי לשמור על חפצים ומסמכים חשובים, לחתום על קובצי PDF בעברית ולהגן על הפרטיות שלך.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="חיפוש במדריכים (למשל: לא לאבד דברים, טופס 101, חתימה, PDF)..." className="w-full rounded-xl border border-slate-800 bg-slate-900 pr-10 pl-3 py-2.5 text-xs text-white" />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {["all", "My-Vault וארגון הבית", "PDF וטפסים בעברית", "אבטחה וניהול עסקי"].map((c) => (
                <button key={c} type="button" onClick={() => setCat(c)} className={`px-3 py-2 rounded-xl text-xs font-bold transition ${cat === c ? "bg-sky-600 text-white" : "bg-slate-900 text-slate-300 border border-slate-800"}`}>
                  {c === "all" ? "כל המדריכים" : c}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {allGuides.map((g) => (
            <article key={g.id} className="rounded-3xl bg-slate-900/75 border border-slate-800 p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between gap-2 text-xs text-emerald-400 font-bold">
                <span className="inline-flex items-center gap-1.5"><ShieldCheck className="w-4 h-4" /> {g.category || "מדריך מעשי · Tanami360"}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white">{g.title}</h2>
              <p className="text-sm font-semibold text-sky-300">{g.summary}</p>
              <p className="text-sm text-slate-300 leading-relaxed">{g.content}</p>
              <div className="pt-2">
                <Link href={g.ctaHref} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs sm:text-sm font-bold transition">
                  <FileText className="w-4 h-4" />
                  <span>{g.ctaText}</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </main>
      <LiveBrandFeedAndCommunity placement="guides-hub" />
      <StudioLegalFooter />
    </div>
  );
}
