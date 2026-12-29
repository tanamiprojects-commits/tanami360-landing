import { DEFAULT_MY_VAULT_ADMIN, type MyVaultAdminSettings } from "./my-vault-engine";
import { CryptoPaymentConfig, DEFAULT_CRYPTO_CONFIG } from "./crypto-vaults-engine";

export type IsraeliProviderId = "tranzila" | "meshulam" | "cardcom" | "payplus" | "morning" | "custom";

export interface TranzilaAdvancedSettings {
  terminalName: string;
  tranzilaPw: string;
  enableBit: boolean;
  enableAppleGooglePay: boolean;
  enableStandingOrder: boolean;
  exemptDealerReceipt: boolean;
  iframeMode: boolean;
  currencyCode: "1" | "2"; // 1 = ILS, 2 = USD
}

export interface ToolPricingRule {
  slug: string;
  label: string;
  freeDailyLimit: number;
  oneTimePriceIls: number;
  checkoutUrl: string;
  enabled: boolean;
}

export interface ExtendedMonetizationConfig {
  enabled: boolean;
  planName: string;
  monthlyPriceIls: number;
  oneTimeAllAccessIls: number;
  freeDailyGlobalLimit: number;
  providerId: IsraeliProviderId;
  providerName: string;
  terminalId: string;
  apiPublicKey: string;
  sandboxMode: boolean;
  checkoutUrl: string;
  monthlyCheckoutUrl: string;
  oneTimeCheckoutUrl: string;
  ctaLabel: string;
  webhookUrl: string;
  successRedirectUrl: string;
  failRedirectUrl: string;
  analyticsId: string;
  tranzila: TranzilaAdvancedSettings;
  crypto: CryptoPaymentConfig;
  myVault?: MyVaultAdminSettings;
  toolPricing: Record<string, ToolPricingRule>;
}

export interface UsageHistoryItem {
  id: string;
  toolSlug: string;
  toolTitle: string;
  actionSummary: string;
  timestamp: string;
  fileSizeKb?: number;
}

export const ISRAELI_PROVIDERS_CATALOG: Record<
  IsraeliProviderId,
  {
    name: string;
    badge: string;
    exemptDealerReady: boolean;
    supportsBit: boolean;
    supportsRecurring: boolean;
    docsHint: string;
  }
> = {
  tranzila: {
    name: "Tranzila (טרנזילה — מומלץ למפתחים ועוסק פטור)",
    badge: "מומלץ • API מלא + Bit + הוראת קבע",
    exemptDealerReady: true,
    supportsBit: true,
    supportsRecurring: true,
    docsHint: "הזן שם מסוף (Terminal) ומפתח TranzilaPW. דף הסליקה תומך בהפקת קבלה לעוסק פטור ללא מע״מ.",
  },
  meshulam: {
    name: "Meshulam / Grow (משולם)",
    badge: "קל להפעלה • Bit + Apple Pay",
    exemptDealerReady: true,
    supportsBit: true,
    supportsRecurring: true,
    docsHint: "הדבק את קישור דף התשלום (Payment Page URL) שנוצר בממשק Grow/משולם.",
  },
  cardcom: {
    name: "CardCom (קארדקום)",
    badge: "אישורית זהב • קבלות עוסק פטור",
    exemptDealerReady: true,
    supportsBit: true,
    supportsRecurring: true,
    docsHint: "הזן מספר מסוף קארדקום וקישור לדף סליקה מאובטח (Low Profile).",
  },
  payplus: {
    name: "PayPlus (פייפלוס)",
    badge: "ממשק מודרני • סליקה מהירה",
    exemptDealerReady: true,
    supportsBit: true,
    supportsRecurring: true,
    docsHint: "הזן Payment Page Link מתוך לוח הבקרה של PayPlus.",
  },
  morning: {
    name: "Morning (חשבונית ירוקה)",
    badge: "אידיאלי לעוסק פטור • קבלה אוטומטית",
    exemptDealerReady: true,
    supportsBit: true,
    supportsRecurring: true,
    docsHint: "צור טופס תשלום ב-Morning (מוגדר כעוסק פטור) והדבק כאן את הקישור.",
  },
  custom: {
    name: "ספק מותאם אישית / קישור ישיר",
    badge: "גמיש",
    exemptDealerReady: true,
    supportsBit: false,
    supportsRecurring: false,
    docsHint: "הדבק כל כתובת URL מאובטחת של דף תשלום חיצוני.",
  },
};

export const DEFAULT_TOOL_PRICING: Record<string, ToolPricingRule> = {
  "smartform-ai": {
    slug: "smartform-ai",
    label: "SmartForm AI — מילוי וחתימת טפסים",
    freeDailyLimit: 3,
    oneTimePriceIls: 39,
    checkoutUrl: "",
    enabled: true,
  },
  "proofcraft-os": {
    slug: "proofcraft-os",
    label: "ProofCraft OS — סטודיו AI וכספת",
    freeDailyLimit: 5,
    oneTimePriceIls: 49,
    checkoutUrl: "",
    enabled: true,
  },
  "digital-signature": {
    slug: "digital-signature",
    label: "חתימה דיגיטלית מתקדמת + כספת חתומים",
    freeDailyLimit: 3,
    oneTimePriceIls: 29,
    checkoutUrl: "",
    enabled: true,
  },
  "business-docs": {
    slug: "business-docs",
    label: "מחולל מסמכים עסקיים (הצעות, חוזים, קבלות)",
    freeDailyLimit: 3,
    oneTimePriceIls: 39,
    checkoutUrl: "",
    enabled: true,
  },
  "hebrew-ai-studio": {
    slug: "hebrew-ai-studio",
    label: "עורך ומתמצת AI מתקדם בעברית",
    freeDailyLimit: 5,
    oneTimePriceIls: 35,
    checkoutUrl: "",
    enabled: true,
  },
  "pdf-studio": {
    slug: "pdf-studio",
    label: "סטודיו PDF מקומי (איחוד, פיצול והמרה)",
    freeDailyLimit: 10,
    oneTimePriceIls: 25,
    checkoutUrl: "",
    enabled: false,
  },
};

const CANONICAL_BASE = "https://www.tanami360.com";
const DEFAULT_WEBHOOK_URL = CANONICAL_BASE + "/api/admin/sync";
const DEFAULT_SUCCESS_URL = CANONICAL_BASE + "/dashboard?payment=success";
const DEFAULT_FAIL_URL = CANONICAL_BASE + "/pricing?payment=cancel";

export const DEFAULT_EXTENDED_MONETIZATION: ExtendedMonetizationConfig = {
  enabled: false,
  planName: "Tanami360 Pro Unlimited",
  monthlyPriceIls: 79,
  oneTimeAllAccessIls: 249,
  freeDailyGlobalLimit: 5,
  providerId: "tranzila",
  providerName: "Tranzila (טרנזילה — עוסק פטור)",
  terminalId: "",
  apiPublicKey: "",
  sandboxMode: false,
  checkoutUrl: "",
  monthlyCheckoutUrl: "",
  oneTimeCheckoutUrl: "",
  ctaLabel: "שדרוג למסלול Pro ללא הגבלה",
  webhookUrl: DEFAULT_WEBHOOK_URL,
  successRedirectUrl: DEFAULT_SUCCESS_URL,
  failRedirectUrl: DEFAULT_FAIL_URL,
  analyticsId: "G-THE8K58M85",
  tranzila: {
    terminalName: "",
    tranzilaPw: "",
    enableBit: true,
    enableAppleGooglePay: true,
    enableStandingOrder: true,
    exemptDealerReceipt: true,
    iframeMode: false,
    currencyCode: "1",
  },
  crypto: DEFAULT_CRYPTO_CONFIG,
  myVault: DEFAULT_MY_VAULT_ADMIN,
  toolPricing: DEFAULT_TOOL_PRICING,
};

export function buildTranzilaDirectUrl(
  config: ExtendedMonetizationConfig,
  amountIls: number,
  productDescription: string,
  isRecurring = false
): string {
  const terminal = (config.tranzila?.terminalName || config.terminalId || "").trim();
  if (!terminal) return "";
  const params = new URLSearchParams({
    sum: String(amountIls),
    currency: config.tranzila?.currencyCode || "1",
    pdesc: productDescription,
    lang: "il",
    success_url_address: config.successRedirectUrl || DEFAULT_SUCCESS_URL,
    fail_url_address: config.failRedirectUrl || DEFAULT_FAIL_URL,
    notify_url_address: config.webhookUrl || DEFAULT_WEBHOOK_URL,
  });
  if (config.tranzila?.enableBit) params.set("bit_pay", "1");
  if (config.tranzila?.enableAppleGooglePay) params.set("apple_pay", "1");
  if (isRecurring && config.tranzila?.enableStandingOrder) {
    params.set("recur_transaction", "4_approved");
    params.set("recur_sum", String(amountIls));
  }
  if (config.tranzila?.exemptDealerReceipt) {
    params.set("exempt_dealer", "1");
  }
  const tranzilaHost = "https://tranzila.com";
  return tranzilaHost + "/" + encodeURIComponent(terminal) + "/iframenew.php?" + params.toString();
}

export function resolveProviderCheckoutUrl(
  config: ExtendedMonetizationConfig,
  planType: "monthly" | "one-time" | "tool",
  toolSlug?: string
): string {
  if (planType === "tool" && toolSlug) {
    const rule = config.toolPricing?.[toolSlug];
    if (rule?.checkoutUrl?.trim()) return rule.checkoutUrl.trim();
    if (config.providerId === "tranzila" && rule) {
      return buildTranzilaDirectUrl(config, rule.oneTimePriceIls, rule.label, false);
    }
  }
  if (planType === "monthly") {
    if (config.monthlyCheckoutUrl?.trim()) return config.monthlyCheckoutUrl.trim();
    if (config.providerId === "tranzila") {
      return buildTranzilaDirectUrl(config, config.monthlyPriceIls, config.planName + " (חודשי)", true);
    }
  }
  if (planType === "one-time") {
    if (config.oneTimeCheckoutUrl?.trim()) return config.oneTimeCheckoutUrl.trim();
    if (config.providerId === "tranzila") {
      return buildTranzilaDirectUrl(config, config.oneTimeAllAccessIls, config.planName + " (גישה קבועה)", false);
    }
  }
  return (config.checkoutUrl || config.monthlyCheckoutUrl || config.oneTimeCheckoutUrl || "").trim();
}

const HISTORY_STORAGE_KEY = "tanami_user_usage_history_v1";
const DAILY_USAGE_KEY = "tanami_daily_usage_counts_v1";
const UNLOCKED_TOOLS_KEY = "tanami_unlocked_tools_v1";

export function recordToolUsage(toolSlug: string, toolTitle: string, actionSummary: string, fileSizeKb?: number) {
  if (typeof window === "undefined") return;
  try {
    const today = new Date().toISOString().slice(0, 10);
    const usageRaw = JSON.parse(localStorage.getItem(DAILY_USAGE_KEY) || "{}");
    if (usageRaw.date !== today) {
      usageRaw.date = today;
      usageRaw.counts = {};
    }
    usageRaw.counts[toolSlug] = (Number(usageRaw.counts[toolSlug]) || 0) + 1;
    localStorage.setItem(DAILY_USAGE_KEY, JSON.stringify(usageRaw));

    const historyRaw: UsageHistoryItem[] = JSON.parse(localStorage.getItem(HISTORY_STORAGE_KEY) || "[]");
    const entry: UsageHistoryItem = {
      id: "act_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      toolSlug,
      toolTitle,
      actionSummary,
      timestamp: new Date().toISOString(),
      fileSizeKb,
    };
    const nextHistory = [entry, ...historyRaw].slice(0, 100);
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(nextHistory));

    const tel = JSON.parse(localStorage.getItem("tanami_tools_telemetry") || "{}");
    tel[toolSlug] = (Number(tel[toolSlug]) || 0) + 1;
    localStorage.setItem("tanami_tools_telemetry", JSON.stringify(tel));
    window.dispatchEvent(new Event("tanami:usage-updated"));
  } catch {}
}

export function getUsageHistory(): UsageHistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(HISTORY_STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export function getTodayUsageCount(toolSlug: string): number {
  if (typeof window === "undefined") return 0;
  try {
    const today = new Date().toISOString().slice(0, 10);
    const usageRaw = JSON.parse(localStorage.getItem(DAILY_USAGE_KEY) || "{}");
    if (usageRaw.date !== today) return 0;
    return Number(usageRaw.counts?.[toolSlug]) || 0;
  } catch {
    return 0;
  }
}

export function getUnlockedTools(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(UNLOCKED_TOOLS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function checkToolQuota(
  toolSlug: string,
  config: ExtendedMonetizationConfig | null,
  isProUser: boolean
): { allowed: boolean; usedToday: number; limit: number; reason?: string } {
  if (!config || !config.enabled || isProUser) {
    return { allowed: true, usedToday: getTodayUsageCount(toolSlug), limit: 9999 };
  }
  const unlocked = getUnlockedTools();
  if (unlocked.includes(toolSlug) || unlocked.includes("all")) {
    return { allowed: true, usedToday: getTodayUsageCount(toolSlug), limit: 9999 };
  }
  const rule = config.toolPricing?.[toolSlug];
  if (rule && !rule.enabled) {
    return { allowed: true, usedToday: getTodayUsageCount(toolSlug), limit: 9999 };
  }
  const limit = rule?.freeDailyLimit ?? config.freeDailyGlobalLimit ?? 5;
  const usedToday = getTodayUsageCount(toolSlug);
  if (usedToday >= limit) {
    return {
      allowed: false,
      usedToday,
      limit,
      reason: "הגעת למכסה החינמית היומית (" + limit + " שימושים). ניתן לשדרג למסלול Pro או לרכוש גישה קבועה לכלי זה.",
    };
  }
  return { allowed: true, usedToday, limit };
}