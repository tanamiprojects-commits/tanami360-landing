export type IsraeliProviderId = "meshulam" | "cardcom" | "tranzila" | "payplus" | "morning" | "stripe" | "custom";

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
  ctaLabel: string;
  webhookUrl: string;
  analyticsId: string;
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
    label: "מחולל מסמכים עסקיים (הצעות, חוזים, חשבוניות)",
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

export const DEFAULT_EXTENDED_MONETIZATION: ExtendedMonetizationConfig = {
  enabled: false,
  planName: "Tanami360 Pro Unlimited",
  monthlyPriceIls: 79,
  oneTimeAllAccessIls: 249,
  freeDailyGlobalLimit: 5,
  providerId: "meshulam",
  providerName: "Meshulam (Grow)",
  terminalId: "",
  apiPublicKey: "",
  sandboxMode: true,
  checkoutUrl: "",
  ctaLabel: "שדרוג למסלול Pro ללא הגבלה",
  webhookUrl: "",
  analyticsId: "G-THE8K58M85",
  toolPricing: DEFAULT_TOOL_PRICING,
};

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
      id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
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
      reason: `הגעת למכסה החינמית היומית (${limit} שימושים). ניתן לשדרג למסלול Pro או לרכוש גישה קבועה לכלי זה.`,
    };
  }
  return { allowed: true, usedToday, limit };
}