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
    slug: "quality-radar",
    title: "Tanami360 Quality & E2E Radar — סורק איכות, SEO והנגשת אתרים",
    shortTitle: "רדאר איכות והנגשת אתרים",
    description: "סריקה חיה בזמן אמת לכל כתובת URL: בדיקת מהירות, תאימות דפדפן, תגיות SEO, הנגשת RTL והפקת תעודת אימות חתומה להורדה ולשיתוף.",
    longDescription: "מנוע בקרת איכות והנגשה מבית Tanami360 Studio: סורק כל אתר או דף נחיתה בזמן אמת, מאמת זמינות שרת, תקינות JavaScript, תגיות אינדוקס והנגשה בעברית, ומפיק תעודת איכות חתומה עם חותמת רשמית לשיתוף.",
    category: "ai-platforms",
    categoryLabel: "פלטפורמות AI של הסטודיו",
    badge: "חדש",
    isExternalPlatform: true,
    externalUrl: "/tools/quality-radar",
    keywords: ["בדיקת איכות אתר", "סורק SEO חי", "בדיקת נגישות RTL", "תעודת איכות אתר", "Tanami360 Quality Radar"],
    accentColor: "from-sky-500 to-emerald-600",
    promoContextTitle: "רוצה לבדוק גם את שכבות האבטחה (CSP & HSTS) של האתר?",
    promoContextDesc: "הפעל את Tanami360 Security Radar לבדיקת 8 שכבות הגנה קריטיות ותעודת אבטחה A+.",
    promoCtaText: "מעבר לסורק האבטחה A+",
    promoCtaUrl: "/tools/security-radar",
    faqs: [
      { q: "האם אפשר לסרוק כל אתר חיצוני ולהוריד תעודה?", a: "כן. הזן כל כתובת URL ציבורית, קבל ציון איכות מפורט והורד תעודת אימות מעוצבת לשיתוף ב-WhatsApp וברשתות." }
    ]
  },
  {
    slug: "security-radar",
    title: "Tanami360 Security Radar — סורק אבטחת אתרים חי (A+)",
    shortTitle: "סורק אבטחת אתרים A+",
    description: "בדיקת אבטחה חיה בזמן אמת לכל כתובת URL ברשת או לכל עמוד במותג, כולל הסבר בעברית פשוטה ותעודת אימות להורדה.",
    longDescription: "מנוע סריקת אבטחת מידע בזמן אמת מבית Tanami360 Studio: בודק 8 שכבות הגנה קריטיות (CSP, HSTS, Anti-Clickjacking, nosniff, Privacy, COOP ו-CORS) ומפיק תעודת אימות מעוצבת לשיתוף.",
    category: "ai-platforms",
    categoryLabel: "פלטפורמות AI של הסטודיו",
    badge: "חדש",
    isExternalPlatform: true,
    externalUrl: "/tools/security-radar",
    keywords: ["סורק אבטחת אתרים", "בדיקת CSP", "בדיקת SSL", "אבטחת מידע A+", "Tanami360 Security Radar"],
    accentColor: "from-emerald-500 to-sky-600",
    promoContextTitle: "רוצה לבדוק גם טפסים וקבצים באפס העלאה לשרת?",
    promoContextDesc: "כל כלי עיבוד ה-PDF והתמונות של Tanami360 פועלים 100% בדפדפן שלך תחת תקן אבטחה A+.",
    promoCtaText: "מעבר לאולר הכלים המאובטח",
    promoCtaUrl: "/tools",
    faqs: [
      { q: "האם אפשר לסרוק כל אתר חיצוני ברשת?", a: "כן. הזן כל כתובת URL ציבורית ותקבל דוח אבטחה חי וברור תוך שניות." },
      { q: "מה המשמעות של ציון A+?", a: "ציון A+ מעיד שהאתר אוכף חומת אש דפדפן (CSP), הצפנה כפויה (HSTS) והגנה מלאה על פרטיות המשתמש." }
    ]
  },
  {
    slug: "crypto-vaults",
    title: "ניהול ארנקי Web3 ו-6 כספות הקריפטו (Non-Custodial)",
    shortTitle: "6 כספות הקריפטו Web3",
    description: "חיבור ישיר ל-MetaMask, WalletConnect, Coinbase ו-Trust Wallet, ניהול 6 כספות מופרדות ובדיקת רשתות בלוקצ׳יין.",
    longDescription: "מערכת ניהול ארנקים וכספות קריפטו בשליטה עצמית מלאה (Non-Custodial) מבית Tanami360 Studio: הפרדה חכמה בין כספת חיסכון קרה, שימוש יומיומי, גישור בין רשתות, סביבת בדיקות ואוצר עמלות.",
    category: "ai-platforms",
    categoryLabel: "פלטפורמות AI של הסטודיו",
    badge: "חדש",
    isExternalPlatform: true,
    externalUrl: "/tools/crypto-vaults",
    keywords: ["6 כספות קריפטו", "ארנק Web3", "MetaMask", "Base Mainnet", "Tanami360 Crypto"],
    accentColor: "from-indigo-500 to-sky-600",
    promoContextTitle: "רוצה לשמור גם קודים ומסמכים בהצפנה?",
    promoContextDesc: "השתמש בכספת My-Vault של Tanami360 לשמירת חפצים, מפתחות וסיסמאות בהצפנת AES-256-GCM בדפדפן.",
    promoCtaText: "כניסה לכספת My-Vault",
    promoCtaUrl: "/tools/my-vault",
    faqs: [
      { q: "האם לאתר יש גישה למפתח הפרטי שלי?", a: "לעולם לא. החיבור מתבצע בארכיטקטורת Non-Custodial עם הרשאת קריאת כתובת וחתימה מאושרת בלבד." }
    ]
  },
  {
    slug: "my-vault",
    title: "Tanami360 My-Vault — כספת אישית ומשרדית בהצפנת AES-256",
    shortTitle: "כספת My-Vault מוצפנת",
    description: "שמירת מיקומי חפצים, אזור נסתר נעול PIN, כספת סודות וסיסמאות בהצפנת AES-256-GCM ושיתופים מהירים.",
    longDescription: "הכספת האישית והמשרדית של Tanami360 Studio: ניהול חפצים לפי חדרים וקטגוריות, כספת סודות מוצפנת מקומית בדפדפן לפני שמירה בענן, ושיתוף מאובטח בלחיצת כפתור.",
    category: "ai-platforms",
    categoryLabel: "פלטפורמות AI של הסטודיו",
    badge: "חדש",
    isExternalPlatform: true,
    externalUrl: "/tools/my-vault",
    keywords: ["כספת סיסמאות מוצפנת", "AES-256", "ניהול חפצים ומסמכים", "My-Vault Tanami360"],
    accentColor: "from-emerald-500 to-teal-600",
    promoContextTitle: "מנהל נכסי קריפטו ורשתות Web3?",
    promoContextDesc: "עבור אל מרכז 6 כספות הקריפטו של Tanami360 לחיבור ארנקים מאובטח וניהול יתרות.",
    promoCtaText: "כניסה ל-6 כספות הקריפטו",
    promoCtaUrl: "/tools/crypto-vaults",
    faqs: [
      { q: "איך הסודות שלי מוגנים בכספת?", a: "כל סוד מוצפן בדפדפן בתקן AES-256-GCM עם גזירת מפתח PBKDF2 מקוד ה-PIN שלך לפני הסנכרון לענן." }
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
    promoCtaUrl: "https://www.tanami360.com#studio-services",
    faqs: [
      { q: "האם הקבצים שלי נשמרים בשרת?", a: "לא. כל פעולת האיחוד והפיצול מתבצעת בזיכרון הדפדפן שלך בלבד. הקובץ לעולם לא נשלח לרשת." },
      { q: "האם הכלי חינמי וללא הגבלה?", a: "כן, הכלי פתוח לשימוש חופשי ויומיומי ללא צורך בהרשמה או השארת אימייל." }
    ]
  },
  {
    slug: "smart-backup",
    title: "מרכז גיבוי חכם, סינון כפילויות וחיבור כונן חיצוני",
    shortTitle: "גיבוי חכם וסינון קבצים",
    description: "סרוק תיקיות או קבצים מכל כונן במחשב, זהה כפילויות לפי SHA-256 בדפדפן, והפק פקודות PowerShell חכמות לכונן חיצוני.",
    longDescription: "מנוע גיבוי חכם מבית Tanami360 Studio הפועל 100% בדפדפן ללא העלאת קבצים לשרת: סריקת קבצים מכל כונן חיצוני או מקומי, איתור כפילויות, סימון ידני לפני אישור, ומחולל פקודות PowerShell לניקוי גיבויים ישנים ושמירה מאובטחת.",
    category: "ai-platforms",
    categoryLabel: "פלטפורמות AI של הסטודיו",
    badge: "100% מקומי",
    keywords: ["גיבוי חכם", "זיהוי קבצים כפולים", "גיבוי לכונן חיצוני", "PowerShell גיבוי", "SHA-256"],
    accentColor: "from-emerald-500 to-teal-600",
    nextStepSlug: "custom-os-builder",
    nextStepLabel: "רוצה משרד אחורי אישי עם סנכרון מלא? להזמנה",
    promoContextTitle: "שמור את היסטוריית הגיבויים והכלים שלך באזור האישי",
    promoContextDesc: "פתח אזור אישי חינמי או שדרג ל-Pro Workspace OS כדי לסנכרן משימות, טוקני גישה ויומני גיבוי בענן מאובטח.",
    promoCtaText: "למעבר לאזור האישי שלך",
    promoCtaUrl: "/dashboard",
    faqs: [
      { q: "האם הקבצים שלי עולים לשרת בזמן הסריקה?", a: "לא. כל סריקת הקבצים וחישוב חתימות ה-SHA-256 מתבצעים 100% מקומית בדפדפן שלך." },
      { q: "האם אפשר לחבר כונן חיצוני ולמחוק גיבויים ישנים אוטומטית?", a: "כן. מחולל ה-PowerShell המובנה מאפשר לבחור כל נתיב יעד (כמו D:\\GIBUI.MUTAG) ולנקות גיבויים עודפים בבטחה." }
    ]
  },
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
    externalUrl: "/admin",
    keywords: ["בניית משרד אחורי", "מערכת ניהול אישית", "פיתוח CRM מותאם", "Tanami360 OS"],
    accentColor: "from-amber-500 to-orange-600",
    promoContextTitle: "הסדר והארגון של Tanami360 — אצלך בעסק",
    promoContextDesc: "במקום להתפזר בין עשרות קובצי אקסל ופתקים, נקים עבורך מערכת שליטה אחת מאובטחת ומותאמת בדיוק לדרך העבודה שלך.",
    promoCtaText: "לתיאום אפיון המערכת שלך",
    promoCtaUrl: "https://www.tanami360.com#studio-services",
    faqs: [
      { q: "האם המערכת מתאימה גם לניהול אישי וגם לעסק?", a: "כן. אנו מתאימים את המודולים בדיוק לצרכים שלך — מניהול משימות וקשרים יומיומיים ועד הצעות מחיר ושיווק." }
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
    promoContextDesc: "Tanami360 Studio (מבית Tanami360 Studio) בונה אתרי מוצר ופלטפורמות Next.js מהירות במיוחד עם ארכיטקטורת SEO מובנית.",
    promoCtaText: "לתיאום אפיון אתר או מערכת",
    promoCtaUrl: "https://www.tanami360.com#studio-services",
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
    promoCtaUrl: "https://www.tanami360.com#studio-services",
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
    externalUrl: "/smartform",
    keywords: ["מילוי טפסי PDF בעברית", "חתימה על PDF", "מחולל קורות חיים", "איתור זכויות"],
    accentColor: "from-cyan-500 to-blue-600",
    promoContextTitle: "רוצה מערכת טפסים או פורטל לקוחות לעסק שלך?",
    promoContextDesc: "אנו מטמיעים מנועי PDF וטפסים דיגיטליים בהתאמה אישית מלאה לארגונים, משרדים ועצמאים.",
    promoCtaText: "הזמן מערכת מותאמת",
    promoCtaUrl: "https://www.tanami360.com#studio-services",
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
    externalUrl: "/proofcraft",
    keywords: ["ProofCraft OS", "כספת פרומפטים", "שיווק שותפים חכם", "סטודיו AI"],
    accentColor: "from-violet-500 to-purple-600",
    promoContextTitle: "רוצה להפיץ כלים ומוצרים כשותף?",
    promoContextDesc: "הצטרף בחינם למרכז השותפים של ProofCraft OS וקבל קישורים חכמים עם מעקב ואנליטיקה בזמן אמת.",
    promoCtaText: "כניסה ל-ProofCraft OS",
    promoCtaUrl: "https://www.tanami360.com#studio-services",
    faqs: [
      { q: "האם פתיחת חשבון ב-ProofCraft OS כרוכה בעלות?", a: "לא, ניתן להתחיל ללא עלות הקמה ולנהל קישורים חכמים ותיק עבודות מאומת." }
    ]
  },
  {
    slug: "message-studio",
    title: "מחולל מסרים, תבניות והודעות עסקיות חכם (100% בדפדפן)",
    shortTitle: "מחולל מסרים והודעות",
    description: "הפק הודעות WhatsApp, הצעות מחיר לעוסק פטור, מיילים ופוסטים מקצועיים בלחיצת כפתור עם מאגר מילים לחיץ — ללא עלות API וללא שליחת מידע לשרת.",
    longDescription: "מחולל טקסטים אלגוריתמי מבית Tanami360 Studio הפועל 100% מקומית בדפדפן: בחירת מילות מפתח לחיצות (Chips), התאמת טון ואורך, שליחה ישירה ל-WhatsApp ולאימייל, ושמירת תבניות לשימוש ועריכה חוזרת.",
    category: "ai-platforms",
    categoryLabel: "פלטפורמות AI של הסטודיו",
    badge: "חדש",
    keywords: ["מחולל הודעות", "תבניות וואטסאפ לעסקים", "כתיבת הצעת מחיר עוסק פטור", "ניסוח מייל עסקי"],
    accentColor: "from-sky-500 to-indigo-600",
    nextStepSlug: "smart-backup",
    nextStepLabel: "רוצה לגבות את התבניות והקבצים שלך אוטומטית? לגיבוי חכם",
    promoContextTitle: "סנכרן את התבניות השמורות שלך בין הטלפון למחשב",
    promoContextDesc: "היכנס לאזור האישי או שדרג לטוקן Pro כדי לשמור את כל התבניות, המשימות ופרופילי הגיבוי בענן מאובטח.",
    promoCtaText: "לאזור האישי שלך",
    promoCtaUrl: "/dashboard",
    faqs: [
      { q: "האם הכלי שולח את הטקסטים שלי לבינה מלאכותית חיצונית?", a: "לא. המחולל מבוסס על אלגוריתם הרכבת תבניות מקומי שרץ 100% בדפדפן שלך בפרטיות מלאה." },
      { q: "האם ניתן לשלוח ישירות לוואטסאפ או למייל מהטלפון?", a: "כן. בלחיצה אחת ההודעה נפתחת ישירות ב-WhatsApp או באפליקציית המייל שלך." }
    ]
  },
  {
    slug: "digital-signature",
    title: "חתימה דיגיטלית מתקדמת על PDF + שמירת מסמכים חתומים",
    shortTitle: "חתימה דיגיטלית וכספת",
    description: "צייר חתימה, בחר מיקום ועמוד ב-PDF, הטמע חותמת זמן ואימות SHA-256 ושמור תיעוד ביומן המסמכים החתומים.",
    longDescription: "כלי חתימה דיגיטלית מתקדם הפועל 100% בדפדפן (Zero-Server): הטמעת חתימה על גבי חוזים וטפסי PDF, חותמת זמן קריפטוגרפית SHA-256 ושמירת היסטוריית מסמכים חתומים.",
    category: "pdf",
    categoryLabel: "מסמכים ו-PDF",
    badge: "חדש",
    keywords: ["חתימה דיגיטלית על PDF", "חתימה אלקטרונית חינם", "חתימה על חוזה", "SHA-256 PDF"],
    accentColor: "from-sky-500 to-indigo-600",
    nextStepSlug: "business-docs",
    nextStepLabel: "צריך להפיק הצעת מחיר או חוזה חדש? עבור למחולל המסמכים העסקיים",
    promoContextTitle: "חתום על חוזים ומסמכים בביטחון מלא",
    promoContextDesc: "כל חתימה מתועדת עם טביעת אצבע קריפטוגרפית SHA-256 ישירות בדפדפן שלך.",
    promoCtaText: "לאזור האישי וכספת המסמכים",
    promoCtaUrl: "/dashboard",
    faqs: [
      { q: "האם המסמך החתום נשלח לשרת חיצוני?", a: "לעולם לא. כל תהליך החתימה והטמעת התמונה ב-PDF מתבצע בזיכרון הדפדפן שלך." }
    ]
  },
  {
    slug: "business-docs",
    title: "מחולל מסמכים עסקיים מתקדם RTL — הצעות מחיר, חוזים וחשבוניות",
    shortTitle: "מחולל מסמכים עסקיים",
    description: "הפק הצעות מחיר, חוזי שירות וחשבוניות בעברית תקנית מיושרת לימין (RTL) עם חישוב מע״מ אוטומטי והדפסה ל-PDF.",
    longDescription: "סטודיו הפקת מסמכים עסקיים מותאם לעוסק פטור, עוסק מורשה וחברות בישראל: יצירת הצעות מחיר, חוזים בסיסיים ודרישות תשלום מעוצבות בעברית RTL.",
    category: "pdf",
    categoryLabel: "מסמכים ו-PDF",
    badge: "חדש",
    keywords: ["מחולל הצעות מחיר", "חוזה שירות בעברית", "הפקת חשבונית עוסק פטור", "מסמכים עסקיים RTL"],
    accentColor: "from-amber-500 to-orange-600",
    nextStepSlug: "digital-signature",
    nextStepLabel: "רוצה לחתום דיגיטלית על המסמך שהפקת? המשך לכלי החתימה",
    promoContextTitle: "נהל את כל הלקוחות והצעות המחיר במקום אחד",
    promoContextDesc: "ב-Tanami360 Studio תוכל להזמין משרד אחורי מותאם אישית לעסק שלך.",
    promoCtaText: "לפרטים על משרד אחורי עסקי",
    promoCtaUrl: "/pricing",
    faqs: [
      { q: "האם המחולל מתאים לעוסק פטור ולעוסק מורשה?", a: "כן, בלחיצת כפתור ניתן לבחור בין הצגה ללא מע״מ (עוסק פטור) לבין תוספת 18% מע״מ כחוק." }
    ]
  },
  {
    slug: "hebrew-ai-studio",
    title: "עורך, מסכם ומנסח AI מתקדם בעברית (100% פרטיות)",
    shortTitle: "עורך ומתמצת AI בעברית",
    description: "סכם מסמכים ארוכים לנקודות מפתח, נסח מחדש טקסטים בסגנון רשמי או שיווקי ותקן פיסוק ושפה בעברית.",
    longDescription: "עוזר עריכה וניסוח חכם בעברית הפועל מקומית בדפדפן בפרטיות מלאה: סיכום חוזים ופגישות, ליטוש ניסוח עסקי ותיקון פיסוק אוטומטי.",
    category: "ai-platforms",
    categoryLabel: "פלטפורמות AI של הסטודיו",
    badge: "חדש",
    keywords: ["סיכום טקסטים בעברית", "ניסוח מקצועי AI", "תיקון שפה ופיסוק", "עורך טקסט חכם"],
    accentColor: "from-purple-500 to-indigo-600",
    nextStepSlug: "message-studio",
    nextStepLabel: "רוצה לשלוח את הטקסט ישירות לוואטסאפ או למייל? עבור למחולל המסרים",
    promoContextTitle: "עבודה חכמה עם טקסטים בעברית ללא דליפת מידע",
    promoContextDesc: "שמור את היסטוריית העריכה והמסמכים שלך באזור האישי המאובטח.",
    promoCtaText: "מעבר לאזור האישי",
    promoCtaUrl: "/dashboard",
    faqs: [
      { q: "האם הטקסטים שאני מדביק נשמרים בשרת?", a: "לא. העיבוד מתבצע בדפדפן שלך בלבד, כך שמידע עסקי ואישי נשאר פרטי לחלוטין." }
    ]
  },
];

export function getToolBySlug(slug: string): TanamiToolItem | undefined {
  return TANAMI_TOOLS.find((t) => t.slug === slug);
}
