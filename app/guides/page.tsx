"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, ArrowLeft, ShieldCheck, FileText } from "lucide-react";
import { StudioTopBar, StudioLegalFooter } from "@/components/tanami/StudioChrome";
import { LiveBrandFeedAndCommunity } from "@/components/tanami/LiveBrandPublicWidgets";

interface SeoGuide {
  id: string;
  title: string;
  summary: string;
  content: string;
  ctaText: string;
  ctaHref: string;
}

const DEFAULT_GUIDES: SeoGuide[] = [
  {
    id: "g_vault",
    title: "איך להגן על הסיסמאות, מפתחות ה-API ונכסי הדיגיטל שלך ב-100% (שיטת Zero-Knowledge)",
    summary: "מדריך מעשי להצפנה מקומית בדפדפן (AES-GCM 256-bit), הפרדה לתתי-כספות חכמות וגיבוי מאובטח בין מחשב לטלפון.",
    content: "שמירת סיסמאות ומפתחות API בקובצי טקסט חשופים מסכנת את העסק. בכספת ה-Zero-Knowledge של Tanami360 ההצפנה והפענוח מתבצעים 100% בדפדפן שלך באמצעות סיסמת מאסטר וקוד שחזור אישי — ללא גישה לשרת חיצוני, עם אפשרות לתתי-כספות מוגנות PIN או חידת זיכרון וייצוא נקי לגיבוי.",
    ctaText: "פתיחת הכספת המוצפנת ומדריך האבטחה",
    ctaHref: "/proofcraft",
  },
  {
    id: "g_101",
    title: "איך למלא ולחתום על טופס 101 אונליין במחשב או בנייד (בלי להדפיס ובלי להעלות לשרת)",
    summary: "מדריך צעד-אחר-צעד למילוי טופס 101 בעברית מימין לשמאל (RTL), הוספת חתימה דיגיטלית ושמירה כקובץ PDF מאובטח.",
    content: "טופס 101 מכיל פרטים אישיים רגישים כמו תעודת זהות, כתובת ופרטי חשבון בנק. ב-SmartForm AI של Tanami360 הקובץ נשאר 100% אצלך בדפדפן ואינו נשלח לאף שרת חיצוני. מעלים את ה-PDF, מוסיפים תיבות טקסט בעברית, חותמים דיגיטלית ומורידים קובץ מוכן לשליחה.",
    ctaText: "פתיחת מערכת SmartForm AI למילוי טופס 101",
    ctaHref: "/smartform",
  },
  {
    id: "g_pdf",
    title: "איחוד, פיצול והקטנת משקל קובצי PDF בעברית בחינם — בלי חשיפת חוזים רגישים",
    summary: "למה אסור להעלות חוזים, דוחות כספיים וצילומי ת״ז לאתרי המרה חינמיים בחו״ל, ואיך מבצעים זאת מקומית בשניות.",
    content: "רוב אתרי ה-PDF החינמיים מעלים את הקובץ שלך לשרת מרוחק. בסטודיו הכלים המקומי של Tanami360 כל העיבוד מתבצע בזיכרון הדפדפן (Client-Side) — ניתן לאחד עשרות קובצי PDF, לחלץ עמודים ספציפיים או להקטין משקל תמונות ל-WebP באפס סיכון.",
    ctaText: "מעבר לאולר כלי ה-PDF והמדיה המקומי",
    ctaHref: "/tools",
  },
  {
    id: "g_backoffice",
    title: "איך מרכזים CRM, הצעות מחיר והנהלת חשבונות לעסק קטן בישראל במערכת אחת",
    summary: "מעבר מאקסלים מפוזרים למערכת BackOffice OS מותאמת אישית בבעלות מלאה של העסק.",
    content: "עסקים קטנים ובינוניים מאבדים שעות יקרות על מעבר בין מערכות נפרדות. ב-Tanami360 Studio אנו מאפיינים ובונים משרד אחורי מותאם אישית הכולל ניהול לידים, הפקת הצעות מחיר והתאמה מלאה לרגולציה בישראל.",
    ctaText: "תיאום שיחת אפיון למשרד אחורי מותאם",
    ctaHref: "/#studio-services",
  },
];

export default function GuidesPage() {
  const [customGuides, setCustomGuides] = useState<SeoGuide[]>([]);

  useEffect(() => {
    fetch("/api/reviews")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.guides)) setCustomGuides(d.guides);
      })
      .catch(() => {});
  }, []);

  const allGuides = [...customGuides, ...DEFAULT_GUIDES];

  return (
    <div dir="rtl" className="min-h-screen bg-[#070B14] text-slate-100">
      <StudioTopBar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10">
        <div className="border-b border-slate-800 pb-6">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30 mb-2">
            <BookOpen className="w-3.5 h-3.5" /> מרכז הידע והמדריכים של Tanami360 Studio
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">מדריכים מעשיים למסמכים, פרטיות וניהול עסקי</h1>
          <p className="text-sm text-slate-400 mt-2">
            פתרונות מהירים לעבודה מאובטחת עם קובצי PDF, טפסים רשמיים ואוטומציה עסקית בישראל.
          </p>
        </div>

        <div className="space-y-6">
          {allGuides.map((g) => (
            <article key={g.id} className="rounded-3xl bg-slate-900/75 border border-slate-800 p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2 text-xs text-emerald-400 font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>מדריך מעשי · Tanami360 Studio</span>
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