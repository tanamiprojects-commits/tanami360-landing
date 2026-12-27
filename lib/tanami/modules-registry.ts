export interface TanamiModuleDef {
  id: string;
  title: string;
  shortDesc: string;
  route: string;
}

export const TANAMI_ENTITLEMENT_MODULES: TanamiModuleDef[] = [
  {
    id: "smart-backup",
    title: "מרכז גיבויים חכם ותזמון אוטומטי",
    shortDesc: "פרופילי גיבוי מרובים, Multi-Bundle, סריקת SHA-256 ופקודות PowerShell מתוזמנות",
    route: "/tools/smart-backup",
  },
  {
    id: "proofcraft-vault",
    title: "כספת Zero-Knowledge מוצפנת AES-256",
    shortDesc: "שמירת סיסמאות, מפתחות API ופרומפטים בהצפנה מקומית מלאה בדפדפן",
    route: "/proofcraft",
  },
  {
    id: "smartform-pro",
    title: "מילוי טפסים חכמים וחתימה דיגיטלית",
    shortDesc: "מילוי טופס 101 ו-PDF בעברית (RTL) וחתימה דיגיטלית ללא העלאה לשרת",
    route: "/smartform",
  },
  {
    id: "personal-backoffice",
    title: "משרד אחורי אישי וסנכרון ענן",
    shortDesc: "ניהול משימות, פנקס עבודה וסנכרון מבודד בין מכשירים תחת חשבון אישי",
    route: "/dashboard",
  },
  {
    id: "local-media-suite",
    title: "אולר כלי PDF, תמונות ווידאו מקומי",
    shortDesc: "איחוד PDF, המרת WebP וכיווץ וידאו 100% בדפדפן",
    route: "/tools",
  },
  {
    id: "message-studio",
    title: "מחולל מסרים ותבניות חכם (WhatsApp, מייל ורשתות)",
    shortDesc: "אלגוריתם הרכבת טקסטים מקומי עם מאגר מילים לחיץ, שליחה ישירה ושמירת תבניות",
    route: "/tools/message-studio",
  },
];

export const ALL_MODULE_IDS = TANAMI_ENTITLEMENT_MODULES.map((m) => m.id);