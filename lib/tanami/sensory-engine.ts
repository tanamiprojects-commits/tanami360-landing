export type SensoryProfile = "studio-pro" | "subtle" | "visual-only" | "silent";
export type SensoryCueType = "start" | "success" | "error" | "click";

export interface SensoryProfileMeta {
  id: SensoryProfile;
  label: string;
  description: string;
  badge: string;
}

export const SENSORY_PROFILES: SensoryProfileMeta[] = [
  {
    id: "studio-pro",
    label: "חוויית סטודיו מלאה",
    description: "צלילי סינתזה קריסטליים לכל פעולה + הילות אישור ואפקטים ויזואליים מלאים.",
    badge: "מומלץ",
  },
  {
    id: "subtle",
    label: "עדין ומאוזן",
    description: "צלילים רכים וקצרים בווליום נמוך + משוב ויזואלי נקי.",
    badge: "רגוע",
  },
  {
    id: "visual-only",
    label: "אפקטים ויזואליים בלבד",
    description: "0 דציבלים — הילות הצלחה, פסי התקדמות והתראות חזותיות ללא סאונד.",
    badge: "ללא שמע",
  },
  {
    id: "silent",
    label: "שקט מוחלט (Mute)",
    description: "כיבוי מוחלט של כל צליל ואפקט מונפש לעבודה משרדית שקטה.",
    badge: "שקט 100%",
  },
];

export interface SensoryDictionaryItem {
  cue: SensoryCueType;
  title: string;
  visualEffect: string;
  meaning: string;
  examples: string;
}

export const SENSORY_DICTIONARY: SensoryDictionaryItem[] = [
  {
    cue: "start",
    title: "צליל התחלת פעולה (Action Start)",
    visualEffect: "פס הילה כחול-טורקיז מונפש (#38BDF8)",
    meaning: "מאותת שהמערכת קלטה את הפקודה והחלה בעיבוד מקומי בדפדפן.",
    examples: "תחילת איחוד/פיצול PDF, סריקת קבצים כפולים, הצפנת כספת או הפקת מסמך.",
  },
  {
    cue: "success",
    title: "צליל אישור והצלחה (Action Success)",
    visualEffect: "הבזק מסגרת אמרלד ירוקה (#10B981) ותגית אימות",
    meaning: "חתימת המותג המאשרת שהפעולה הושלמה בהצלחה והתוצאה מוכנה.",
    examples: "העתקת נוסח ללוח, שמירת תבנית, חתימה על טופס 101, סנכרון בענן או יצוא קובץ.",
  },
  {
    cue: "error",
    title: "צליל פעולה לא תקינה / שגיאה (Action Error)",
    visualEffect: "רעידה אופקית עדינה (Shake) והדגשה אדומה בשדה",
    meaning: "התראה מיידית וברורה שמשהו חסר או לא תקין ודורש תיקון לפני המשך.",
    examples: "שליחת טופס ללא שדה חובה, קובץ לא נתמך, קוד PIN שגוי או מפתח כספת שגוי.",
  },
  {
    cue: "click",
    title: "נקישת ניווט ובחירה (UI Click)",
    visualEffect: "הארת כרטיסייה אינטראקטיבית",
    meaning: "משוב מגע דיגיטלי מדויק בבחירת כלים, קטגוריות וסעיפים לחיצים.",
    examples: "סימון סעיפים במחולל המסרים, מעבר בין מודולים ושינוי הגדרות.",
  },
];

export interface BrandModuleGuide {
  path: string;
  title: string;
  image: string;
  capabilities: string;
  verifiedOutcome: string;
}

export const BRAND_MODULES_DICTIONARY: BrandModuleGuide[] = [
  {
    path: "/tools/message-studio",
    title: "מחולל מסרים ומסמכים חכם",
    image: "/brand/module-tools.webp",
    capabilities: "הרכבת הצעות מחיר (0% מע״מ), פניות לרשויות, ביטול עסקה כחוק וגבייה בלחיצה.",
    verifiedOutcome: "נוסח מאומת עם מד דיוק 100%, מוכן להעתקה או שליחה ישירה ל-WhatsApp.",
  },
  {
    path: "/smartform",
    title: "SmartForm AI — מילוי טפסים וחתימה",
    image: "/brand/module-smartform.webp",
    capabilities: "מילוי טפסים רשמיים בעברית (RTL) על גבי ה-PDF המקורי, חתימה דיגיטלית ומחולל קו״ח.",
    verifiedOutcome: "קובץ PDF חתום ומוכן להגשה שנשמר מקומית בלבד ללא העלאה לשרת.",
  },
  {
    path: "/tools",
    title: "אולר כלים מקומי (PDF, תמונות, וידאו וגיבוי)",
    image: "/brand/module-tools.webp",
    capabilities: "איחוד ופיצול PDF, דחיסת תמונות ווידאו, ואיתור קבצים כפולים ב-SHA-256.",
    verifiedOutcome: "קובץ מעובד להורדה מיידית תוך שמירה מלאה על פרטיות (Zero-Server Upload).",
  },
  {
    path: "/proofcraft",
    title: "ProofCraft OS — כספת Zero-Knowledge",
    image: "/brand/module-proofcraft.webp",
    capabilities: "הצפנת סיסמאות והערות רגישות ב-AES-256 ואריזת חבילות הקשר לעבודה עם AI.",
    verifiedOutcome: "מידע מוצפן במפתח אישי שרק לך יש גישה אליו.",
  },
  {
    path: "/dashboard",
    title: "אזור אישי וסנכרון העדפות",
    image: "/brand/hero-studio.webp",
    capabilities: "ניהול תבניות שמורות, גישה מהירה לכל הכלים וסנכרון פרופיל השמע והאפקטים.",
    verifiedOutcome: "הגדרות החוויה (כולל שקט מוחלט) נשמרות ומסונכרנות אוטומטית.",
  },
  {
    path: "/admin",
    title: "משרד אחורי ומרכז שליטה (BackOffice OS)",
    image: "/brand/module-admin.webp",
    capabilities: "ניהול לקוחות, הנהלת חשבונות עוסק פטור, אישור ביקורות וגיבוי מערכת מלא.",
    verifiedOutcome: "שליטה תפעולית מלאה ומבוקרת על כל נכסי המותג.",
  },
];

const STORAGE_KEY = "tanami_sensory_profile_v1";

export function getSavedSensoryProfile(): SensoryProfile {
  if (typeof window === "undefined") return "studio-pro";
  try {
    const val = localStorage.getItem(STORAGE_KEY) as SensoryProfile | null;
    if (val && ["studio-pro", "subtle", "visual-only", "silent"].includes(val)) {
      return val;
    }
  } catch {}
  return "studio-pro";
}

export function saveSensoryProfile(profile: SensoryProfile): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, profile);
    document.documentElement.setAttribute("data-sensory", profile);
    window.dispatchEvent(new CustomEvent("tanami:sensory-change", { detail: profile }));
  } catch {}
}

export function playSensoryCue(cue: SensoryCueType, overrideProfile?: SensoryProfile): void {
  if (typeof window === "undefined") return;
  const profile = overrideProfile || getSavedSensoryProfile();

  if (cue === "error") {
    window.dispatchEvent(new CustomEvent("tanami:visual-cue", { detail: "error" }));
  } else if (cue === "success") {
    window.dispatchEvent(new CustomEvent("tanami:visual-cue", { detail: "success" }));
  } else if (cue === "start") {
    window.dispatchEvent(new CustomEvent("tanami:visual-cue", { detail: "start" }));
  }

  if (profile === "silent" || profile === "visual-only") return;

  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const gainScale = profile === "subtle" ? 0.04 : 0.11;

    const playTone = (freq: number, startOffset: number, duration: number, type: OscillatorType = "sine") => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(gainScale, now + startOffset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    if (cue === "start") {
      playTone(440, 0, 0.12, "triangle");
      playTone(660, 0.09, 0.18, "sine");
    } else if (cue === "success") {
      playTone(523.25, 0, 0.14, "sine");
      playTone(659.25, 0.08, 0.16, "sine");
      playTone(783.99, 0.16, 0.28, "triangle");
    } else if (cue === "error") {
      playTone(220, 0, 0.16, "sawtooth");
      playTone(175, 0.14, 0.24, "sawtooth");
    } else if (cue === "click") {
      playTone(720, 0, 0.045, "sine");
    }
  } catch {}
}