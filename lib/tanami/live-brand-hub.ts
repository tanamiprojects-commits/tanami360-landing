export type ContentPlacement = "global-ticker" | "home-feed" | "tools-rail" | "guides-hub" | "all";
export type ContentStatus = "published" | "draft" | "hidden";
export type ConnectorCategory = "ai" | "rss" | "telegram" | "newsletter" | "custom";

export interface LiveContentItem {
  id: string;
  title: string;
  summary: string;
  body: string;
  badge: string;
  placement: ContentPlacement;
  status: ContentStatus;
  pinned: boolean;
  ctaLabel?: string;
  ctaHref?: string;
  sourceName?: string;
  updatedAt: string;
}

export interface ApiConnectorConfig {
  id: string;
  name: string;
  providerKey: string;
  category: ConnectorCategory;
  description: string;
  isFreeTierIsrael: boolean;
  enabled: boolean;
  endpointUrl: string;
  httpMethod: "GET" | "POST";
  apiKey: string;
  authHeaderName: string;
  customPayloadTemplate?: string;
  jsonItemsPath?: string;
  jsonTitleField?: string;
  jsonSummaryField?: string;
  jsonLinkField?: string;
  lastTestedAt?: string;
  lastTestOk?: boolean;
  lastTestMessage?: string;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  topic: string;
  message: string;
  visibility: "public" | "private";
  status: "approved" | "pending" | "archived";
  adminReply?: string;
  votes: number;
  createdAt: string;
}

export interface LiveBrandHubState {
  tickerEnabled: boolean;
  communityWidgetEnabled: boolean;
  operatorModeLabel: string;
  items: LiveContentItem[];
  connectors: ApiConnectorConfig[];
  communityPosts: CommunityPost[];
}

export const DEFAULT_API_CONNECTORS: ApiConnectorConfig[] = [
  {
    id: "conn_rss_web3_global",
    name: "פיד חדשות Web3, קריפטו ו-DeFi (RSS חינם)",
    providerKey: "rss-web3-feed",
    category: "rss",
    description: "מושך עדכוני שוק, רשתות Layer-2 ואבטחת ארנקים (Cointelegraph / Decrypt RSS) ישירות למדריכים ולמעבדת 60 שניות Web3.",
    isFreeTierIsrael: true,
    enabled: true,
    endpointUrl: "https://cointelegraph.com",
    httpMethod: "GET",
    apiKey: "",
    authHeaderName: "",
    lastTestMessage: "מוכן לשליפת כתבות Web3 — לחץ על בדיקת חיבור וייבוא",
  },
  {
    id: "conn_rss_tech_il",
    name: "פיד חדשות טכנולוגיה וסייבר (RSS חינם ללא מפתח)",
    providerKey: "rss-feed",
    category: "rss",
    description: "מושך כותרות ועדכונים מאתרי טכנולוגיה ואבטחת מידע (RSS/Atom) בחינם לחלוטין וללא צורך בהרשמה.",
    isFreeTierIsrael: true,
    enabled: false,
    endpointUrl: "https://geektime.co.il",
    httpMethod: "GET",
    apiKey: "",
    authHeaderName: "",
    lastTestMessage: "מוכן להפעלה — לחץ על בדיקת חיבור או ייבוא כתבות",
  },
  {
    id: "conn_gemini_free",
    name: "Google Gemini AI (שכבה חינמית מלאה בישראל)",
    providerKey: "google-gemini",
    category: "ai",
    description: "מנוע בינה מלאכותית חינמי מבית Google AI Studio לניסוח טיפים יומיים, סיכומי מדריכים ותגובות בעברית.",
    isFreeTierIsrael: true,
    enabled: false,
    endpointUrl: "https://googleapis.com",
    httpMethod: "POST",
    apiKey: "",
    authHeaderName: "x-goog-api-key",
    lastTestMessage: "הזן מפתח חינמי מ-aistudio.google.com והפעל",
  },
  {
    id: "conn_telegram_bot",
    name: "Telegram Bot API (הפצת עדכונים חינם ללא הגבלה)",
    providerKey: "telegram-bot",
    category: "telegram",
    description: "שליחת עדכוני תוכן והתראות מהמותג ישירות לערוץ או קבוצת הטלגרם שלך בחינם.",
    isFreeTierIsrael: true,
    enabled: false,
    endpointUrl: "https://telegram.org<TOKEN>/sendMessage",
    httpMethod: "POST",
    apiKey: "",
    authHeaderName: "",
    lastTestMessage: "הזן טוקן בוט מ-@BotFather וכתובת Endpoint",
  },
  {
    id: "conn_brevo_newsletter",
    name: "Brevo / Resend דיוור וניוזלטר (תוכנית חינם)",
    providerKey: "brevo-email",
    category: "newsletter",
    description: "חיבור רשימת תפוצה ועדכוני מותג למנויים (עד 300 מיילים ביום בחינם ב-Brevo או 3,000 בחודש ב-Resend).",
    isFreeTierIsrael: true,
    enabled: false,
    endpointUrl: "https://brevo.com",
    httpMethod: "POST",
    apiKey: "",
    authHeaderName: "api-key",
    lastTestMessage: "מוכן להזנת API Key",
  },
];

export const DEFAULT_LIVE_BRAND_HUB: LiveBrandHubState = {
  tickerEnabled: true,
  communityWidgetEnabled: true,
  operatorModeLabel: "מצב עורך תוכן (Operator)",
  items: [
    {
      id: "item_welcome_live",
      title: "סטודיו Tanami360 עודכן: 24 כלים חכמים עובדים 100% בדפדפן ללא העלאה לשרת",
      summary: "כל כלי ה-PDF, רדאר האבטחה, רדאר האיכות והכספת המוצפנת זמינים כעת בחינם בעברית מלאה.",
      body: "מערכת Tanami360 Studio פועלת בארכיטקטורת Zero-Upload: הקבצים והנתונים הרגישים שלך מעובדים מקומית בדפדפן בלבד. ניתן לעבור בין הכלים, להפיק תעודות אימות ולשתף תוצאות בלחיצה.",
      badge: "עדכון מערכת חי",
      placement: "all",
      status: "published",
      pinned: true,
      ctaLabel: "מעבר לאולר הכלים החכמים",
      ctaHref: "/tools",
      sourceName: "צוות Tanami360",
      updatedAt: new Date().toISOString(),
    },
  ],
  connectors: DEFAULT_API_CONNECTORS,
  communityPosts: [
    {
      id: "comm_seed_1",
      authorName: "דניאל ר.",
      topic: "הצעה לכלי חדש",
      message: "נשמח לכלי שממיר חשבוניות סרוקות לטבלת אקסל מסודרת ישירות בדפדפן!",
      visibility: "public",
      status: "approved",
      adminReply: "תודה דניאל! נכנס לתוכנית העבודה הקרובה של הסטודיו.",
      votes: 14,
      createdAt: new Date().toISOString(),
    },
  ],
};

export function normalizeLiveBrandHub(raw: unknown): LiveBrandHubState {
  if (!raw || typeof raw !== "object") return DEFAULT_LIVE_BRAND_HUB;
  const obj = raw as Partial<LiveBrandHubState>;
  const existingConnectors = Array.isArray(obj.connectors) ? obj.connectors : [];
  const mergedConnectors = [...existingConnectors];
  for (const def of DEFAULT_API_CONNECTORS) {
    if (!mergedConnectors.some((c) => c.id === def.id || c.providerKey === def.providerKey)) {
      mergedConnectors.push(def);
    }
  }
  return {
    tickerEnabled: typeof obj.tickerEnabled === "boolean" ? obj.tickerEnabled : true,
    communityWidgetEnabled: typeof obj.communityWidgetEnabled === "boolean" ? obj.communityWidgetEnabled : true,
    operatorModeLabel: typeof obj.operatorModeLabel === "string" && obj.operatorModeLabel ? obj.operatorModeLabel : "מצב עורך תוכן (Operator)",
    items: Array.isArray(obj.items) ? obj.items : DEFAULT_LIVE_BRAND_HUB.items,
    connectors: mergedConnectors,
    communityPosts: Array.isArray(obj.communityPosts) ? obj.communityPosts : DEFAULT_LIVE_BRAND_HUB.communityPosts,
  };
}

export function getItemsForPlacement(items: LiveContentItem[], placement: ContentPlacement): LiveContentItem[] {
  const seenIds = new Set<string>();
  const seenTitles = new Set<string>();
  const result: LiveContentItem[] = [];

  const sorted = [...items].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  for (const item of sorted) {
    if (item.status !== "published") continue;
    if (item.placement !== "all" && item.placement !== placement) continue;
    const normTitle = item.title.trim().toLowerCase();
    if (seenIds.has(item.id) || seenTitles.has(normTitle)) continue;
    seenIds.add(item.id);
    seenTitles.add(normTitle);
    result.push(item);
  }
  return result;
}