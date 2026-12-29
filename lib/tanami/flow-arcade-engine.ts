export type FlowMissionId = "gallery-tinder" | "bureaucracy-translator" | "instant-sign" | "whatsapp-clip" | "privacy-blur" | "security-scan";

export interface FlowMissionConfig {
  id: FlowMissionId;
  enabled: boolean;
  badge: string;
  title: string;
  subtitle: string;
  avgSeconds: number;
  xpReward: number;
  targetToolPath: string;
  quickActionLabel: string;
  accentColor: "amber" | "sky" | "emerald" | "purple" | "rose";
}

export interface FlowArcadeConfig {
  arcadeEnabled: boolean;
  bannerTitle: string;
  bannerSubtitle: string;
  dailyChallengeTitle: string;
  dailyChallengeMissionId: FlowMissionId;
  dailyChallengeBonusXp: number;
  socialPulseEnabled: boolean;
  missions: FlowMissionConfig[];
  updatedAt: string;
}

export interface FlowArcadeStats {
  totalTasksCleared: number;
  totalSecondsSaved: number;
  dailyCompletions: number;
  dailyDate: string;
}

export const DEFAULT_FLOW_CONFIG: FlowArcadeConfig = {
  arcadeEnabled: true,
  bannerTitle: "מכונת ניקוי הראש — 60 שניות בתור",
  bannerSubtitle: "הפוך רגעי המתנה משעממים לסיפוק מיידי: מחק צילומי מסך כפולים, חתום על טפסים או טשטש פרטים בלחיצה אחת — 100% בדפדפן.",
  dailyChallengeTitle: "אתגר היום: טשטוש פרטיות או ניקוי 3 צילומי מסך ב-45 שניות",
  dailyChallengeMissionId: "privacy-blur",
  dailyChallengeBonusXp: 50,
  socialPulseEnabled: true,
  updatedAt: new Date().toISOString(),
  missions: [
    {
      id: "security-scan",
      enabled: true,
      badge: "30 שניות",
      title: "רדאר אבטחה חי (ציון A+)",
      subtitle: "סרוק כל אתר ברשת או עמוד במותג והפק תעודת אבטחה מעוצבת בלחיצה",
      avgSeconds: 30,
      xpReward: 40,
      targetToolPath: "/tools/security-radar",
      quickActionLabel: "הפעל סורק אבטחה חי",
      accentColor: "emerald",
    },
    {
      id: "gallery-tinder",
      enabled: true,
      badge: "30 שניות",
      title: "פח הזבל של הגלריה",
      subtitle: "החלק שמאלה לדילוג וימינה לכיווץ והורדת ZIP נקי בלי כפילויות",
      avgSeconds: 30,
      xpReward: 25,
      targetToolPath: "/tools/image-optimizer",
      quickActionLabel: "בחר תמונות מהנייד למשחק",
      accentColor: "amber",
    },
    {
      id: "privacy-blur",
      enabled: true,
      badge: "15 שניות",
      title: "מנקה הפרטיות לפני שיתוף",
      subtitle: "העלמת מספרי טלפון, ת״ז ופרטים רגישים מצילום מסך לפני שליחה בקבוצה",
      avgSeconds: 15,
      xpReward: 30,
      targetToolPath: "/tools/image-optimizer",
      quickActionLabel: "העלה צילום מסך לטשטוש מהיר",
      accentColor: "rose",
    },
    {
      id: "instant-sign",
      enabled: true,
      badge: "45 שניות",
      title: "חותמת ואישור בדקה",
      subtitle: "טופס לגן, לבית ספר או לקופת חולים? חתום עם האצבע ושלח בוואטסאפ בלי מדפסת",
      avgSeconds: 45,
      xpReward: 35,
      targetToolPath: "/smartform",
      quickActionLabel: "פתח טופס לחתימה מהירה",
      accentColor: "emerald",
    },
    {
      id: "bureaucracy-translator",
      enabled: true,
      badge: "40 שניות",
      title: "מתורגמן הבירוקרטיה",
      subtitle: "הפוך מכתב מעצבן מעירייה או חברת תקשורת להודעת ביטול או תשובה מוכנה בלחיצה",
      avgSeconds: 40,
      xpReward: 30,
      targetToolPath: "/tools/message-studio",
      quickActionLabel: "נסח תשובה בלחיצה",
      accentColor: "sky",
    },
    {
      id: "whatsapp-clip",
      enabled: true,
      badge: "35 שניות",
      title: "קליל לוואטסאפ ולסטורי",
      subtitle: "חתוך וכווץ סרטון כבד מהטיול לקליפ קליל שנשלח תוך שנייה בוואטסאפ",
      avgSeconds: 35,
      xpReward: 25,
      targetToolPath: "/tools/media-compressor",
      quickActionLabel: "בחר סרטון לכיווץ מהיר",
      accentColor: "purple",
    },
  ],
};

export const DEFAULT_FLOW_STATS: FlowArcadeStats = {
  totalTasksCleared: 1420,
  totalSecondsSaved: 58400,
  dailyCompletions: 48,
  dailyDate: new Date().toISOString().slice(0, 10),
};