"use client";
export function useLanguage() {
  return {
    locale: "he" as const,
    dir: "rtl" as const,
    t: {
      upload: {
        title: "מילוי טפסים חכם על גבי PDF ותמונה",
        privacyBefore: "הקובץ מעובד ישירות בדפדפן שלך — פרטיות מלאה ללא שליחה לשרת",
        dropTitle: "גרור לכאן קובץ PDF או תמונה (JPG / PNG)",
        dropHint: "בחר קובץ מהמחשב או מהנייד",
        formats: "פורמטים נתמכים: PDF, JPG, PNG, WebP",
        maxSize: "גודל מרבי: עד 20MB",
        multiPage: "תמיכה במסמכים מרובי עמודים",
        analyzing: "מכין את המסמך למילוי..."
      }
    }
  };
}