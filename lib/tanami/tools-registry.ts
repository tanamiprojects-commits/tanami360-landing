export type ToolCategory = "pdf" | "images" | "media" | "ai-platforms";

export interface ToolFaqItem {
  q: string;
  a: string;
}

export interface TanamiToolItem {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  longDescription: string;
  category: ToolCategory;
  categoryLabel: string;
  badge?: "חדש" | "פופולרי" | "מערכת דגל" | "100% מקומי";
  isExternalPlatform?: boolean;
  externalUrl?: string;
  keywords: string[];
  accentColor: string;
  nextStepSlug?: string;
  nextStepLabel?: string;
  promoContextTitle: string;
  promoContextDesc: string;
  promoCtaText: string;
  promoCtaUrl: string;
  faqs: ToolFaqItem[];
}

export const TOOL_CATEGORIES: { id: ToolCategory | "all"; label: string }[] = [
  { id: "all", label: "כל הכלים והמערכות" },
  { id: "pdf", label: "מסמכים ו-PDF" },
  { id: "images", label: "תמונות וגרפיקה" },
  { id: "media", label: "וידאו ואודיו" },
  { id: "ai-platforms", label: "פלטפורמות AI של הסטודיו" },
];

export const TANAMI_TOOLS: TanamiToolItem[] = [
  {
    slug: "custom-os-builder",
    title: "בניית משרד אחורי ומרכז שליטה אישי או עסקי בהתאמה אישית",
    shortTitle: "הזמנת משרד אחורי אישי",
    description: "רוצה מערכת ניהול מסודרת כמו של Tanami360? נבנה עבורך מרכז שליטה חכם לניהול לקוחות, משימות אישיות, הצעות מחיר ושיווק.",
    longDescription: "שירות אפיון ופיתוח מלא מבית Tanami360 Studio: בניית משרד אחורי דיגיטלי מאובטח ומותאם ב-100% לצרכים האישיים או העסקיים שלך — כולל CRM, אוטומציות, הצעות מחיר, מעקב שיווק וגיבויים אוטומטיים.",
    category: "ai-platforms",
    categoryLabel: "פלטפורמות AI של הסטודיו",
    badge: "מערכת דגל",
    isExternalPlatform: true,
    externalUrl: "https://tanami360.com#studio-services",
    keywords: ["בניית משרד אחורי", "מערכת ניהול אישית", "פיתוח CRM מותאם", "Tanami360 OS"],
    accentColor: "from-amber-500 to-orange-600",
    promoContextTitle: "הסדר והארגון של Tanami360 — אצלך בעסק",
    promoContextDesc: "במקום להתפזר בין עשרות קובצי אקסל ופתקים, נקים עבורך מערכת שליטה אחת מאובטחת ומותאמת בדיוק לדרך העבודה שלך.",
    promoCtaText: "לתיאום אפיון המערכת שלך",
    promoCtaUrl: "https://tanami360.com#studio-services",
    faqs: [
      { q: "האם המערכת מתאימה גם לניהול אישי וגם לעסק?", a: "כן. אנו מתאימים את המודולים בדיוק לצרכים שלך — מניהול משימות וקשרים יומיומיים ועד הצעות מחיר ושיווק." }
    ]
  },
  {
    slug: "pdf-studio",
    title: "איחוד, פיצול והקטנת קובצי PDF בדפדפן",
    shortTitle: "סטודיו PDF מקומי",
    description: "אחד מספר קובצי PDF למסמך אחד או חלץ עמודים נבחרים ישירות בדפדפן — בלי שהמסמכים הרגישים עוזבים את המחשב.",
    longDescription: "כלי מקצועי לטיפול במסמכי PDF בצד הלקוח (Client-Side). מושלם לחוזים, חשבוניות, דוחות ומסמכים אישיים. אפס העלאה לשרת, אפס הגבלת שימוש ופרטיות מוחלטת.",
    category: "pdf",
    categoryLabel: "מסמכים ו-PDF",
    badge: "100% מקומי",
    keywords: ["איחוד PDF חינם", "פיצול PDF בעברית", "עריכת PDF מאובטחת", "Tanami360 PDF"],
    accentColor: "from-sky-500 to-blue-600",
    nextStepSlug: "smartform-ai",
    nextStepLabel: "צריך למלא פרטים או לחתום בעברית על המסמך? המשך ל-SmartForm AI",
    promoContextTitle: "ממלאים טפסים ידנית בעסק?",
    promoContextDesc: "ב-Tanami360 Studio פיתחנו את SmartForm AI — מערכת למילוי וחתימה על טפסי PDF בעברית תקינה על גבי המסמך המקורי.",
    promoCtaText: "נסה את SmartForm AI בחינם",
    promoCtaUrl: "https://tanami360.com#studio-services",
    faqs: [
      { q: "האם הקבצים שלי נשמרים בשרת?", a: "לא. כל פעולת האיחוד והפיצול מתבצעת בזיכרון הדפדפן שלך בלבד. הקובץ לעולם לא נשלח לרשת." },
      { q: "האם הכלי חינמי וללא הגבלה?", a: "כן, הכלי פתוח לשימוש חופשי ויומיומי ללא צורך בהרשמה או השארת אימייל." }
    ]
  },
  {
    slug: "image-optimizer",
    title: "כיווץ תמונות באצווה והמרה מהירה ל-WebP / JPG",
    shortTitle: "מכווץ וממיר תמונות",
    description: "גרור עשרות תמונות יחד, הקטן נפח בעד 80% תוך שמירה על חדות, המר ל-WebP והורד הכל בקובץ ZIP אחד.",
    longDescription: "מנוע אופטימיזציית תמונות מבוסס HTML5 Canvas שרץ מקומית במחשב שלך. אידיאלי לבעלי אתרים, משווקים ומנהלי חנויות אונליין שרוצים לשפר מהירות טעינה ו-SEO.",
    category: "images",
    categoryLabel: "תמונות וגרפיקה",
    badge: "פופולרי",
    keywords: ["כיווץ תמונות חינם", "המרה ל WebP", "הקטנת גודל תמונה", "אופטימיזציה לאתר"],
    accentColor: "from-emerald-500 to-teal-600",
    nextStepSlug: "pdf-studio",
    nextStepLabel: "רוצה להפוך מסמכים סרוקים לקובץ PDF מאוחד? עבור לסטודיו PDF",
    promoContextTitle: "רוצה אתר מהיר שמדורג גבוה בגוגל?",
    promoContextDesc: "צוות Tanami360 Studio בונה אתרי מוצר ופלטפורמות Next.js מהירות במיוחד עם ארכיטקטורת SEO מובנית.",
    promoCtaText: "לתיאום אפיון אתר או מערכת",
    promoCtaUrl: "https://tanami360.com#studio-services",
    faqs: [
      { q: "כמה תמונות אפשר לכווץ בבת אחת?", a: "ניתן לגרור עשרות תמונות במקביל, לבחור איכות דחיסה ופורמט יעד (WebP, JPEG, PNG) ולהוריד את כולן בקובץ ZIP." },
      { q: "האם איכות התמונה נפגעת?", a: "המנוע מאזן חכם בין רמת הדחיסה לחדות התמונה, כך שהחיסכון בנפח מקסימלי ללא ירידה מורגשת לעין." }
    ]
  },
  {
    slug: "media-compressor",
    title: "כיווץ וידאו וחילוץ אודיו MP3 ישירות בדפדפן",
    shortTitle: "מכווץ וידאו ו-MP3",
    description: "הקטן נפח סרטוני MP4/MOV לשליחה בוואטסאפ או במייל (עד 25MB), או חלץ פסקול שמע נקי מכל סרטון.",
    longDescription: "עיבוד מדיה חכם בצד הלקוח: בחר גודל יעד ב-MB או מצב איזון איכות, כווץ סרטונים כבדים או הפוך הקלטות זום והרצאות לקובץ שמע קל להאזנה.",
    category: "media",
    categoryLabel: "וידאו ואודיו",
    badge: "חדש",
    keywords: ["כיווץ סרטון לוואטסאפ", "הקטנת נפח וידאו", "וידאו ל MP3 חינם", "כיווץ MP4 בדפדפן"],
    accentColor: "from-purple-500 to-indigo-600",
    nextStepSlug: "image-optimizer",
    nextStepLabel: "צריך לכווץ גם תמונות ממוזערות (Thumbnails)? עבור לממיר התמונות",
    promoContextTitle: "מייצר תוכן וידאו או מנהל שיווק?",
    promoContextDesc: "גלה את מערכות האוטומציה ויצירת התוכן של Tanami360 והפוך תהליכים ידניים למכונה משומנת.",
    promoCtaText: "הכר את פתרונות הסטודיו",
    promoCtaUrl: "https://tanami360.com#studio-services",
    faqs: [
      { q: "האם הסרטון עולה לשרת חיצוני?", a: "לעולם לא. העיבוד מתבצע בדפדפן שלך בלבד, כך שסרטונים פרטיים ועסקיים נשארים מאובטחים אצלך." },
      { q: "איך מכווצים סרטון לגודל שמתאים למייל?", a: "בחר במצב 'גודל יעד', הגדר 20MB (מתחת למגבלת ה-25MB של Gmail) והמנוע יתאים את קצב הנתונים אוטומטית." }
    ]
  },
  {
    slug: "smartform-ai",
    title: "SmartForm AI — מילוי וחתימה על טפסי PDF בעברית + איתור זכויות",
    shortTitle: "SmartForm AI",
    description: "מילוי טפסים רשמיים בעברית תקינה על גבי ה-PDF המקורי, מחולל קורות חיים מקצועי וקטלוג שירותים וזכויות.",
    longDescription: "פלטפורמת דגל חיה בייצור מבית Tanami360: פותרת את כאב הראש של מילוי טפסי PDF בעברית, כוללת מחולל קורות חיים מעוצב ומסלול איתור זכויות.",
    category: "ai-platforms",
    categoryLabel: "פלטפורמות AI של הסטודיו",
    badge: "מערכת דגל",
    isExternalPlatform: true,
    externalUrl: "https://tanami360.com",
    keywords: ["מילוי טפסי PDF בעברית", "חתימה על PDF", "מחולל קורות חיים", "איתור זכויות"],
    accentColor: "from-cyan-500 to-blue-600",
    promoContextTitle: "רוצה מערכת טפסים או פורטל לקוחות לעסק שלך?",
    promoContextDesc: "אנו מטמיעים מנועי PDF וטפסים דיגיטליים בהתאמה אישית מלאה לארגונים, משרדים ועצמאים.",
    promoCtaText: "הזמן מערכת מותאמת",
    promoCtaUrl: "https://tanami360.com#studio-services",
    faqs: [
      { q: "האם המערכת תומכת בעברית מימין לשמאל (RTL)?", a: "כן, המערכת נבנתה מהיסוד לעברית תקינה על גבי טפסים רשמיים." }
    ]
  },
  {
    slug: "proofcraft-os",
    title: "ProofCraft Fintech OS — סטודיו AI, כספת פרומפטים ומרכז שותפים",
    shortTitle: "ProofCraft OS",
    description: "סביבת עבודה ליזמים, מפתחים ומשווקי שותפים: כספת פרומפטים הנדסית, ניהול קישורים חכמים ואנליטיקה.",
    longDescription: "הפלטפורמה העסקית של Tanami360 ליזמים ומשווקים: בניית מוצרים מאומתים, שיטת 12 השלבים, ומרכז שותפים חכם להפצת כלים ומוצרים.",
    category: "ai-platforms",
    categoryLabel: "פלטפורמות AI של הסטודיו",
    badge: "מערכת דגל",
    isExternalPlatform: true,
    externalUrl: "https://tanami360.com#studio-services",
    keywords: ["ProofCraft OS", "כספת פרומפטים", "שיווק שותפים חכם", "סטודיו AI"],
    accentColor: "from-violet-500 to-purple-600",
    promoContextTitle: "רוצה להפיץ כלים ומוצרים כשותף?",
    promoContextDesc: "הצטרף בחינם למרכז השותפים של ProofCraft OS וקבל קישורים חכמים עם מעקב ואנליטיקה בזמן אמת.",
    promoCtaText: "כניסה ל-ProofCraft OS",
    promoCtaUrl: "https://tanami360.com#studio-services",
    faqs: [
      { q: "האם פתיחת חשבון ב-ProofCraft OS כרוכה בעלות?", a: "לא, ניתן להתחיל ללא עלות הקמה ולנהל קישורים חכמים ותיק עבודות מאומת." }
    ]
  },
  {
    slug: "smartqr-feastqr",
    title: "SmartQR & FeastQR — תפריטים דיגיטליים חכמים וקודי QR דינמיים לעסקים",
    shortTitle: "SmartQR / FeastQR",
    description: "מערכת תפריטים דיגיטליים למסעדות ובתי קפה, הזמנות מהשולחן וקודי QR חכמים עם ניהול בזמן אמת.",
    longDescription: "פלטפורמת אירוח ומסחר חכמה מבית Tanami360: יצירת תפריט דיגיטלי מעוצב למובייל, עדכון מחירים ומנות בשנייה, וקודי QR דינמיים ממותגים לעסקים.",
    category: "ai-platforms",
    categoryLabel: "פלטפורמות AI של הסטודיו",
    badge: "חדש",
    isExternalPlatform: true,
    externalUrl: "https://tanami360.com#studio-services",
    keywords: ["תפריט דיגיטלי QR", "SmartQR", "FeastQR", "תפריט למסעדה במובייל"],
    accentColor: "from-emerald-500 to-lime-600",
    promoContextTitle: "רוצה תפריט דיגיטלי או מערכת הזמנות לעסק?",
    promoContextDesc: "נשיק עבורך מערכת SmartQR מותאמת למיתוג העסק שלך תוך ימים ספורים.",
    promoCtaText: "לתיאום הדגמה לעסק",
    promoCtaUrl: "https://tanami360.com#studio-services",
    faqs: [{ q: "האם אפשר לעדכן מחירים ומנות לבד?", a: "כן, דרך ממשק ניהול פשוט בעברית מכל טלפון או מחשב." }]
  },
  {
    slug: "dealsniper-pro",
    title: "DealSniper Pro — סוכן AI לאיתור דילים, השוואת מחירים והתראות ירידת מחיר",
    shortTitle: "DealSniper Pro",
    description: "מנוע סריקה חכם שמאתר ירידות מחיר אמיתיות, מסנן מבצעים פיקטיביים ושולח התראה ברגע שמוצר יורד למחיר יעד.",
    longDescription: "מערכת ניטור מחירים וצרכנות חכמה מבית Tanami360: מעקב היסטורי אחר מחירים, ניתוח כדאיות מבוסס AI והתראות מיידיות.",
    category: "ai-platforms",
    categoryLabel: "פלטפורמות AI של הסטודיו",
    badge: "פופולרי",
    isExternalPlatform: true,
    externalUrl: "https://tanami360.com#studio-services",
    keywords: ["איתור דילים AI", "DealSniper Pro", "מעקב ירידת מחירים", "השוואת מחירים חכמה"],
    accentColor: "from-rose-500 to-amber-500",
    promoContextTitle: "רוצה מנוע סריקה או אוטומציית מחירים לעסק?",
    promoContextDesc: "אנו בונים סוכני ניטור ואיסוף נתונים (Scraping & Alerts) מותאמים לכל נישה.",
    promoCtaText: "הזמן אוטומציית נתונים",
    promoCtaUrl: "https://tanami360.com#studio-services",
    faqs: [{ q: "איך המערכת מזהה הנחה אמיתית?", a: "היא משווה את המחיר הנוכחי להיסטוריית המחירים לאורך זמן ולא רק לאחוז ההנחה המוצהר." }]
  },
  {
    slug: "devshorts-ai",
    title: "DevShorts AI — סטודיו ליצירת סרטונים קצרים, תסריטים וויראליות עם AI",
    shortTitle: "DevShorts AI",
    description: "הפיכת רעיונות, מאמרים וטיפים טכנולוגיים לתסריטי Shorts / Reels / TikTok מוכנים לצילום והפצה.",
    longDescription: "מערכת תוכן ליוצרים ומפתחים מבית Tanami360: כתיבת הוקים (Hooks) חזקים, תסריטים קצרים וקצביים, והכנה להפצה מרובת-פלטפורמות.",
    category: "ai-platforms",
    categoryLabel: "פלטפורמות AI של הסטודיו",
    badge: "חדש",
    isExternalPlatform: true,
    externalUrl: "https://tanami360.com#studio-services",
    keywords: ["יצירת Shorts עם AI", "DevShorts AI", "תסריטים לטיקטוק ורילס", "אוטומציית וידאו"],
    accentColor: "from-fuchsia-500 to-purple-600",
    promoContextTitle: "רוצה מכונת תוכן אורגני לעסק שלך?",
    promoContextDesc: "נבנה עבורך מערכת תוכן מותאמת למותג שמייצרת פוסטים ותסריטים בלחיצת כפתור.",
    promoCtaText: "לתיאום אפיון מערכת תוכן",
    promoCtaUrl: "https://tanami360.com#studio-services",
    faqs: [{ q: "האם התסריטים מותאמים לעברית?", a: "כן, כולל ניסוח שיווקי טבעי ומבנה פתיחה שמחזיק צופים." }]
  },
  {
    slug: "ai-builder-toolkit",
    title: "AI Builder Toolkit — ארגז כלים הנדסי לבניית מוצרי SaaS ואוטומציות AI",
    shortTitle: "AI Builder Toolkit",
    description: "תבניות ארכיטקטורה, סקריפטים לניהול הקשר חכם (Smart Context) וכלי פיתוח מהירים ליזמים ובוני מערכות.",
    longDescription: "ערכת הכלים המקצועית של Tanami360 לבניית מוצרים דיגיטליים במהירות: ניהול הקשר נקי מול מודלי AI, תבניות Full-Stack מאובטחות ושיטות עבודה מוכחות.",
    category: "ai-platforms",
    categoryLabel: "פלטפורמות AI של הסטודיו",
    badge: "מערכת דגל",
    isExternalPlatform: true,
    externalUrl: "https://tanami360.com#studio-services",
    keywords: ["AI Builder Toolkit", "בניית מוצרי SaaS", "ניהול הקשר AI", "פיתוח מהיר"],
    accentColor: "from-sky-400 to-indigo-600",
    promoContextTitle: "יש לך רעיון למוצר SaaS או כלי AI?",
    promoContextDesc: "נהפוך את הרעיון שלך למוצר חי באוויר עם סליקה, אבטחה ו-SEO תוך שבועות ספורים.",
    promoCtaText: "התחל לבנות איתנו",
    promoCtaUrl: "https://tanami360.com#studio-services",
    faqs: [{ q: "למי מיועד ארגז הכלים?", a: "ליזמים, מפתחים ובעלי עסקים שרוצים לבנות מערכות AI יציבות ומאובטחות." }]
  }
];

export function getToolBySlug(slug: string): TanamiToolItem | undefined {
  return TANAMI_TOOLS.find((t) => t.slug === slug);
}