export type RiskLevelId = "conservative" | "balanced" | "growth";

export interface VaultSmartTemplate {
  id: string;
  title: string;
  badge: string;
  targetVaultId: string;
  riskLevel: RiskLevelId;
  riskScore: number; // 1-10
  expectedAnnualYieldMin: number;
  expectedAnnualYieldMax: number;
  recommendedHorizonMonths: number;
  assetMix: { symbol: string; percent: number; role: string }[];
  beginnerSummary: string;
  stepByStepAction: string[];
  legalAndSafetyNote: string;
}

export interface VaultOperationGuide {
  id: "send" | "receive" | "savings" | "allocator" | "bridge";
  title: string;
  plainExplanation: string;
  whenToUse: string;
  safetyChecklist: string[];
  legalDisclosure: string;
}

export interface VaultAuditEntry {
  id: string;
  timestamp: string;
  actionType: "ONCHAIN_SEND" | "TEMPLATE_APPLIED" | "RISK_SIMULATION" | "ADDRESS_COPIED";
  vaultName: string;
  amountLabel: string;
  txHash?: string;
  chainName: string;
  status: "confirmed" | "simulated";
}

export const VAULT_SMART_TEMPLATES: VaultSmartTemplate[] = [
  {
    id: "long-term-fortress",
    title: "מבצר חיסכון ארוך-טווח (מינימום סיכון)",
    badge: "מומלץ למתחילים • שימור הון",
    targetVaultId: "savings",
    riskLevel: "conservative",
    riskScore: 2,
    expectedAnnualYieldMin: 4.5,
    expectedAnnualYieldMax: 7.5,
    recommendedHorizonMonths: 24,
    assetMix: [
      { symbol: "USDC", percent: 75, role: "מטבע יציב צמוד דולר לשמירה על ערך הקרן" },
      { symbol: "ETH", percent: 25, role: "חשיפה מדודה לתשתית הבלוקצ׳יין המרכזית" },
    ],
    beginnerSummary:
      "תבנית ייעודית לכספת החיסכון ארוך-הטווח: 75% מהסכום נשמר במטבע יציב צמוד דולר (USDC) כדי למנוע תנודתיות חדה, ו-25% מושקעים ב-ETH לצמיחה מתונה לאורך זמן.",
    stepByStepAction: [
      "בחר את סכום ההשקעה בדולרים ($) והזז את מחוון הסיכון לוודא התאמה ליעד.",
      "לחץ על 'החל תבנית על כספת חיסכון' — המערכת תכין עבורך את הפקודה המדויקת.",
      "אשר את העסקה בארנק MetaMask (מומלץ על רשת Base Mainnet לעמלות מזעריות של סנטים בודדים).",
    ],
    legalAndSafetyNote:
      "הכספים נשארים בשליטתך הבלעדית (Non-Custodial) בארנק שלך. התשואה המוצגת הינה סימולציה סטטיסטית היסטורית ואינה מהווה הבטחת תשואה או ייעוץ השקעות מוסדר.",
  },
  {
    id: "smart-balance-60-40",
    title: "תיק צמיחה מאוזן (איזון רווח-סיכון)",
    badge: "פופולרי • 60/40 חכם",
    targetVaultId: "multisig",
    riskLevel: "balanced",
    riskScore: 5,
    expectedAnnualYieldMin: 8.0,
    expectedAnnualYieldMax: 16.0,
    recommendedHorizonMonths: 18,
    assetMix: [
      { symbol: "USDC", percent: 50, role: "כרית ביטחון נזילה לירידות שוק" },
      { symbol: "ETH", percent: 50, role: "מנוע צמיחה מרכזי ברשת Ethereum ו-Base" },
    ],
    beginnerSummary:
      "שילוב מאוזן בין יציבות דולרית (50%) לבין פוטנציאל עליית ערך של Ethereum (50%). מתאים למי שרוצה ליהנות מעליות בשוק הקריפטו תוך הגנה על מחצית מההון.",
    stepByStepAction: [
      "הגדר את הסכום הרצוי במחולל ההשקעה החכמה.",
      "בדוק את תרחיש הרווח והסיכון המרבי בתצוגה החיה.",
      "בצע הפקדה או העברה בלחיצת כפתור לכספת העתודה המקצועית.",
    ],
    legalAndSafetyNote:
      "נכסים דיגיטליים חשופים לתנודתיות מחירים. לעולם אל תשקיע סכום הנדרש לך למחיה שוטפת, ושמור את ביטוי השחזור (Seed Phrase) מחוץ לרשת.",
  },
  {
    id: "dynamic-alpha-growth",
    title: "מנוע צמיחה מואץ (מקסימום פוטנציאל)",
    badge: "לבעלי אופק ארוך • תנודתיות גבוהה",
    targetVaultId: "daily",
    riskLevel: "growth",
    riskScore: 8,
    expectedAnnualYieldMin: 14.0,
    expectedAnnualYieldMax: 32.0,
    recommendedHorizonMonths: 36,
    assetMix: [
      { symbol: "ETH", percent: 80, role: "חשיפה גבוהה לצמיחת רשתות Layer-1 ו-Layer-2" },
      { symbol: "USDC", percent: 20, role: "רזרבה לניצול הזדמנויות ותשלום עמלות רשת" },
    ],
    beginnerSummary:
      "אסטרטגיה הממקדת 80% מההון ב-ETH כדי למקסם רווחים בתקופות צמיחה, לצד 20% נזילות דולרית.",
    stepByStepAction: [
      "וודא שרמת הסיכון מתאימה לפרופיל האישי שלך באמצעות מחוון הסיכון.",
      "התחל בהפקדה מדורגת (DCA) במקום סכום חד-פעמי גדול.",
      "עקוב אחר היחס ביומן הפעולות ובצע איזון תקופתי.",
    ],
    legalAndSafetyNote:
      "אזהרת סיכון מוגברת: פוטנציאל רווח גבוה מלווה באפשרות לירידות ערך חדות בטווח הקצר. האחריות על ביצוע הפעולה חלה על המשתמש בלבד.",
  },
];

export const VAULT_OPERATION_GUIDES: Record<VaultOperationGuide["id"], VaultOperationGuide> = {
  send: {
    id: "send",
    title: "שליחה והעברה אמיתית בשרשרת (On-Chain Send)",
    plainExplanation:
      "פעולה זו מעבירה מטבעות (ETH או USDC) ישירות מהארנק המחובר שלך אל כתובת הכספת שבחרת או אל כל כתובת חיצונית. הפעולה נרשמת לצמיתות בבלוקצ׳יין.",
    whenToUse: "כשברצונך להעביר כסף בפועל לארנק קר, לחבר, לבורסה או לאחת מ-6 הכספות המוגדרות.",
    safetyChecklist: [
      "וודא שבחרת את הרשת הנכונה (מומלץ Base Mainnet לעמלות נמוכות).",
      "אמת את 4 התווים הראשונים והאחרונים של כתובת היעד לפני האישור.",
      "השאר תמיד כ-$1–$2 ב-ETH לתשלום עמלת רשת (Gas).",
    ],
    legalDisclosure:
      "טרנזקציות בלוקצ׳יין הינן סופיות ובלתי הפיכות (Irreversible). ל-Tanami360 אין גישה למפתחות שלך ואין אפשרות לבטל עסקה לאחר אישורה בארנק.",
  },
  receive: {
    id: "receive",
    title: "קבלת כספים והפקדה בטוחה לכספת (Receive)",
    plainExplanation:
      "הצגת הכתובת הציבורית של הכספת וקוד QR לסריקה. מסירת הכתובת הציבורית בטוחה לחלוטין ומאפשרת רק להפקיד אליך כספים.",
    whenToUse: "כשאתה מושך כספים מבורסה (כגון Binance, Coinbase, Kraken) או מקבל תשלום מלקוח.",
    safetyChecklist: [
      "ודא שהשולח משתמש באותה רשת (לדוגמה: שליחה מ-Base אל כתובת Base).",
      "מומלץ לבצע העברת ניסיון קטנה של $2–$5 לפני העברת סכום גדול.",
    ],
    legalDisclosure:
      "הכתובת הציבורית משמשת לקבלת נכסים בלבד. לעולם אל תשתף את המפתח הפרטי (Private Key) או את 12/24 מילות השחזור עם אף גורם.",
  },
  savings: {
    id: "savings",
    title: "תוכנית חיסכון חכמה ומדדי סיכון (Wealth & Risk Lab)",
    plainExplanation:
      "כלי תכנון וסימולציה המאפשר לבחור תבנית השקעה מוכנה, לשחק עם סכום ההשקעה ורמת הסיכון, ולראות מראש את התשואה הצפויה מול הסיכון.",
    whenToUse: "לפני ביצוע השקעה או הפקדה לכספת חיסכון ארוכת טווח.",
    safetyChecklist: [
      "בחר רמת סיכון התואמת לאופק הזמן שלך (מעל שנה מומלץ לחיסכון).",
      "פזר בין מטבע יציב (USDC) לבין מטבע צמיחה (ETH).",
    ],
    legalDisclosure:
      "המידע, הסימולציות והתבניות מוצגים לצורכי למידה ותכנון עצמי בלבד ואינם מהווים ייעוץ פיננסי, ייעוץ השקעות או שיווק השקעות כהגדרתם בחוק.",
  },
  allocator: {
    id: "allocator",
    title: "מנוע חלוקה אוטומטית בין 6 הכספות (Smart Allocator)",
    plainExplanation:
      "מחשבון חכם שמחלק כל סכום שתזין בין 6 הכספות לפי מפתח בטיחות מקצועי: 50% חיסכון, 20% עתודה, 15% יומיומי, 10% גישור ו-5% אוצר.",
    whenToUse: "כשאתה מקבל סכום כסף חדש ורוצה לדעת בדיוק כמה להקצות לכל מטרה.",
    safetyChecklist: [
      "שמור על לפחות 50% מהתיק בכספת החיסכון או במטבעות יציבים.",
      "השתמש בכספת היומיומית בלבד להתחברות לאתרי Web3.",
    ],
    legalDisclosure:
      "חלוקת האחוזים הינה המלצה מתודולוגית לניהול סיכונים אישי וניתנת להתאמה מלאה על ידי המשתמש.",
  },
  bridge: {
    id: "bridge",
    title: "גישור והעברה בין רשתות בלוקצ׳יין (Cross-Chain Bridge)",
    plainExplanation:
      "העברת נכסים מרשת אחת לאחרת (למשל מ-Ethereum Mainnet היקרה אל Base Mainnet המהירה והזולה).",
    whenToUse: "כשהיתרה שלך נמצאת ברשת אחת ואתה צריך אותה ברשת אחרת בעמלות נמוכות.",
    safetyChecklist: [
      "השתמש אך ורק בגשרים רשמיים ומאומתים (כגון Base Official Bridge).",
      "בדוק את זמני ההמתנה ואת עמלת הרשת לפני ביצוע הגישור.",
    ],
    legalDisclosure:
      "שירותי גישור חיצוניים מופעלים על ידי פרוטוקולים מבוזרים צד-ג׳. באחריות המשתמש לוודא תאימות רשתות לפני ביצוע העברה.",
  },
};

export function simulateVaultProjection(params: {
  principalUsd: number;
  monthlyAddUsd: number;
  months: number;
  riskScore: number; // 1..10
}) {
  const { principalUsd, monthlyAddUsd, months, riskScore } = params;
  const clampedRisk = Math.max(1, Math.min(10, riskScore));
  const annualRate = 0.03 + clampedRisk * 0.022; // 5.2% to 25%
  const maxDrawdownPct = Math.round(clampedRisk * 5.5); // 6% to 55%
  const monthlyRate = annualRate / 12;

  let balance = Math.max(0, principalUsd);
  const totalContributed = balance + Math.max(0, monthlyAddUsd) * months;
  for (let m = 0; m < months; m++) {
    balance = (balance + Math.max(0, monthlyAddUsd)) * (1 + monthlyRate);
  }
  const estimatedProfit = Math.max(0, balance - totalContributed);
  return {
    projectedTotalUsd: balance,
    totalContributedUsd: totalContributed,
    estimatedProfitUsd: estimatedProfit,
    annualRatePct: Number((annualRate * 100).toFixed(1)),
    maxDrawdownPct,
  };
}

const AUDIT_STORAGE_KEY = "tanami360_vault_audit_ledger_v1";

export function loadVaultAuditLedger(): VaultAuditEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendVaultAuditEntry(entry: Omit<VaultAuditEntry, "id" | "timestamp">): VaultAuditEntry[] {
  if (typeof window === "undefined") return [];
  const next: VaultAuditEntry = {
    ...entry,
    id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toLocaleString("he-IL"),
  };
  const current = loadVaultAuditLedger();
  const updated = [next, ...current].slice(0, 40);
  try {
    localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(updated));
  } catch {}
  return updated;
}