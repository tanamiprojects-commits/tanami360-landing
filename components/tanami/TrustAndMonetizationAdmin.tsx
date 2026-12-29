"use client";
import { Web3AdminMonitorCard } from "@/components/tanami/Web3AdminMonitorCard";
import { DEFAULT_MY_VAULT_ADMIN } from "@/lib/tanami/my-vault-engine";

import React, { useEffect, useState } from "react";
import { ShieldCheck, Check, X, Trash2, CreditCard, Link2, Save, Star, PlusCircle, Sliders, Building2, Wallet, Copy, ClipboardPaste, BookOpen, Sparkles } from "lucide-react";
import AnalyticsControlCard from "./AnalyticsControlCard";
import AdminSecurityRadarPanel from "./AdminSecurityRadarPanel";
import BrandAssetsStudioCard from "./BrandAssetsStudioCard";
import { DEFAULT_BRAND_ASSETS, mergeBrandAssets, type BrandAssetsRegistry } from "@/lib/tanami/brand-assets-engine";
import CryptoVaultsManager from "./CryptoVaultsManager";
import type { VerifiedReview } from "./SocialProofHub";
import {
  DEFAULT_EXTENDED_MONETIZATION,
  DEFAULT_TOOL_PRICING,
  ISRAELI_PROVIDERS_CATALOG,
  type ExtendedMonetizationConfig,
  type IsraeliProviderId,
} from "@/lib/tanami/usage-and-billing";
import { DEFAULT_CRYPTO_CONFIG, SUPPORTED_WEB3_CHAINS } from "@/lib/tanami/crypto-vaults-engine";

type AdminSubTab = "fiat" | "crypto" | "myvault" | "pricing" | "guide" | "assets";

export default function TrustAndMonetizationAdmin() {
  const [activeTab, setActiveTab] = useState<AdminSubTab>("fiat");
  const [reviews, setReviews] = useState<VerifiedReview[]>([]);
  const [config, setConfig] = useState<ExtendedMonetizationConfig>(DEFAULT_EXTENDED_MONETIZATION);
  const [brandAssets, setBrandAssets] = useState<BrandAssetsRegistry>(DEFAULT_BRAND_ASSETS);
  const [cachedPayload, setCachedPayload] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [newAuthor, setNewAuthor] = useState("");
  const [newRole, setNewRole] = useState("");
  const [newTool, setNewTool] = useState("SmartForm AI — מילוי טפסים ו-PDF");
  const [newText, setNewText] = useState("");
  useEffect(() => {
    fetch("/api/admin/sync")
      .then((r) => r.json())
      .then((data) => {
        const p = data?.payload || {};
        setCachedPayload(p);
        if (Array.isArray(p.reviews)) setReviews(p.reviews);
        if (p.brandAssets) setBrandAssets(mergeBrandAssets(p.brandAssets));
        if (p.monetizationConfig) {
          const mc = p.monetizationConfig;
          setConfig({
            ...DEFAULT_EXTENDED_MONETIZATION,
            ...mc,
            tranzila: { ...DEFAULT_EXTENDED_MONETIZATION.tranzila, ...(mc.tranzila || {}) },
            crypto: {
              ...DEFAULT_CRYPTO_CONFIG,
              ...(mc.crypto || {}),
              vaults: Array.isArray(mc.crypto?.vaults) && mc.crypto.vaults.length === 6 ? mc.crypto.vaults : DEFAULT_CRYPTO_CONFIG.vaults,
            },
            toolPricing: { ...DEFAULT_TOOL_PRICING, ...(mc.toolPricing || {}) },
          });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const syncToCloud = async (nextReviews: VerifiedReview[], nextConfig: ExtendedMonetizationConfig) => {
    setSaving(true);
    setStatusMsg(null);
    try {
      const mergedPayload = { ...cachedPayload, reviews: nextReviews, monetizationConfig: nextConfig, brandAssets };
      const saveRes = await fetch("/api/admin/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload: mergedPayload }),
      });
      if (saveRes.ok) {
        setCachedPayload(mergedPayload);
        setStatusMsg("כל הגדרות הסליקה, טרנזילה, 6 הכספות והמחירים נשמרו וסונכרנו לענן ולכל 35 הדפים!");
      } else {
        setStatusMsg("שגיאה בסנכרון מול השרת. ודא שאתה מחובר לחשבון המנהל.");
      }
    } catch {
      setStatusMsg("שגיאת תקשורת מול שרת הסנכרון.");
    } finally {
      setSaving(false);
    }
  };

  const copyText = (key: string, val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const pasteIntoField = async (setter: (val: string) => void) => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setter(text.trim());
    } catch {
      // clipboard permission fallback
    }
  };
  if (loading) {
    return <div className="p-6 text-sm text-slate-400">טוען מרכז שליטה במוניטיזציה, טרנזילה ו-6 כספות הקריפטו...</div>;
  }

  const activeProviderMeta = ISRAELI_PROVIDERS_CATALOG[config.providerId] || ISRAELI_PROVIDERS_CATALOG.tranzila;

  return (
    <div dir="rtl" className="space-y-6">
      <AnalyticsControlCard analyticsId={config.analyticsId} onChangeAnalyticsId={(nextId) => setConfig({ ...config, analyticsId: nextId })} onQuickSave={() => syncToCloud(reviews, config)} saving={saving} />

      <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-5 text-slate-100 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Building2 className="h-5 w-5 text-indigo-400" />
              מרכז סליקה, עוסק פטור ו-6 כספות קריפטו
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              שליטה מאוחדת על טרנזילה, ספקי סליקה בישראל וניהול כספות Web3 — מסונכרן אוטומטית לכל האתר
            </p>
          </div>
          <button
            type="button"
            onClick={() => syncToCloud(reviews, config)}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg hover:from-indigo-500 hover:to-blue-500 transition"
          >
            <Save className="h-4 w-4" />
            {saving ? "מסנכרן לענן..." : "שמור וסנכרן לכל האתר"}
          </button>
        </div>

        {statusMsg && (
          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-medium text-emerald-300">
            {statusMsg}
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2 border-b border-slate-800 pb-4">
          {[
            { id: "fiat", label: "1. סליקה ישראלית וטרנזילה", icon: CreditCard },
            { id: "crypto", label: "2. קריפטו ו-6 הכספות", icon: Wallet }, { id: "myvault", label: "3. כספת My-Vault", icon: ShieldCheck },
            { id: "pricing", label: "3. מחירי כלים ומכסות", icon: Sliders },
            { id: "guide", label: "4. מדריך עוסק פטור והמלצות", icon: BookOpen },
            { id: "assets", label: "5. נכסי מותג ומדיה", icon: Sparkles },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as AdminSubTab)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  active
                    ? "bg-indigo-600 text-white shadow"
                    : "bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
        {activeTab === "fiat" && (
          <div className="mt-5 space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <label className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-4 cursor-pointer">
                <div>
                  <div className="text-sm font-bold text-white">הפעלת מנוע סליקה ותשלומים</div>
                  <div className="text-xs text-slate-400">הצגת כפתורי רכישה ושדרוג באתר</div>
                </div>
                <input
                  type="checkbox"
                  checked={config.enabled}
                  onChange={(e) => setConfig({ ...config, enabled: e.target.checked })}
                  className="h-5 w-5 accent-indigo-500"
                />
              </label>

              <label className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-4 cursor-pointer">
                <div>
                  <div className="text-sm font-bold text-white">מצב בדיקות (Sandbox Mode)</div>
                  <div className="text-xs text-slate-400">כבה כדי לעבור לגבייה חיה (Live)</div>
                </div>
                <input
                  type="checkbox"
                  checked={config.sandboxMode}
                  onChange={(e) => setConfig({ ...config, sandboxMode: e.target.checked })}
                  className="h-5 w-5 accent-amber-500"
                />
              </label>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <label className="block text-xs font-bold text-slate-300 mb-1">ספק סליקה ישראלי פעיל</label>
                <select
                  value={config.providerId}
                  onChange={(e) => {
                    const pid = e.target.value as IsraeliProviderId;
                    setConfig({ ...config, providerId: pid, providerName: ISRAELI_PROVIDERS_CATALOG[pid].name });
                  }}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                >
                  {(Object.keys(ISRAELI_PROVIDERS_CATALOG) as IsraeliProviderId[]).map((pid) => (
                    <option key={pid} value={pid}>
                      {ISRAELI_PROVIDERS_CATALOG[pid].name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="rounded-2xl border border-indigo-500/30 bg-indigo-950/20 p-4 text-xs text-indigo-200">
              <div className="font-bold text-white mb-1">{activeProviderMeta.name} — {activeProviderMeta.badge}</div>
              <div>{activeProviderMeta.docsHint}</div>
            </div>

            {config.providerId === "tranzila" && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-4">
                <div className="text-sm font-bold text-white">הגדרות מתקדמות — טרנזילה (Tranzila Direct / iFrame / Bit)</div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">שם מסוף טרנזילה (Terminal Name)</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        dir="ltr"
                        value={config.tranzila.terminalName}
                        onChange={(e) => setConfig({ ...config, terminalId: e.target.value, tranzila: { ...config.tranzila, terminalName: e.target.value } })}
                        placeholder="לדוגמה: tanami360"
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => pasteIntoField((val) => setConfig({ ...config, terminalId: val, tranzila: { ...config.tranzila, terminalName: val } }))}
                        className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-slate-200 hover:bg-slate-700"
                        title="הדבק מהלוח"
                      >
                        <ClipboardPaste className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">מפתח אימות / Token Key (TranzilaPW)</label>
                    <div className="flex gap-2">
                      <input
                        type="password"
                        dir="ltr"
                        value={config.tranzila.tranzilaPw}
                        onChange={(e) => setConfig({ ...config, apiPublicKey: e.target.value, tranzila: { ...config.tranzila, tranzilaPw: e.target.value } })}
                        placeholder="••••••••••••"
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => pasteIntoField((val) => setConfig({ ...config, apiPublicKey: val, tranzila: { ...config.tranzila, tranzilaPw: val } }))}
                        className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-slate-200 hover:bg-slate-700"
                        title="הדבק מהלוח"
                      >
                        <ClipboardPaste className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4 text-xs">
                  {[
                    { key: "enableBit", label: "תשלום ב-Bit" },
                    { key: "enableAppleGooglePay", label: "Apple / Google Pay" },
                    { key: "enableStandingOrder", label: "הוראת קבע (מנויים)" },
                    { key: "exemptDealerReceipt", label: "קבלה לעוסק פטור (ללא מע״מ)" },
                  ].map((opt) => (
                    <label key={opt.key} className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(config.tranzila[opt.key as keyof typeof config.tranzila])}
                        onChange={(e) => setConfig({ ...config, tranzila: { ...config.tranzila, [opt.key]: e.target.checked } })}
                        className="h-4 w-4 accent-indigo-500"
                      />
                      <span className="text-slate-200 font-medium">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">קישור סליקה — מנוי חודשי ({config.monthlyPriceIls} ₪)</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    dir="ltr"
                    value={config.monthlyCheckoutUrl || config.checkoutUrl}
                    onChange={(e) => setConfig({ ...config, checkoutUrl: e.target.value, monthlyCheckoutUrl: e.target.value })}
                    placeholder="https://tranzila.com..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => pasteIntoField((val) => setConfig({ ...config, checkoutUrl: val, monthlyCheckoutUrl: val }))}
                    className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-slate-200 hover:bg-slate-700"
                    title="הדבק קישור סליקה"
                  >
                    <ClipboardPaste className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">קישור סליקה — חבילת הכל כלול חד-פעמית ({config.oneTimeAllAccessIls} ₪)</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    dir="ltr"
                    value={config.oneTimeCheckoutUrl}
                    onChange={(e) => setConfig({ ...config, oneTimeCheckoutUrl: e.target.value })}
                    placeholder="https://tranzila.com..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => pasteIntoField((val) => setConfig({ ...config, oneTimeCheckoutUrl: val }))}
                    className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-slate-200 hover:bg-slate-700"
                    title="הדבק קישור סליקה"
                  >
                    <ClipboardPaste className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4 space-y-2">
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <Link2 className="h-3.5 w-3.5 text-indigo-400" />
                כתובות חזרה ו-Webhook למסוף הסליקה (העתקה בלחיצת כפתור):
              </div>
              {[
                { key: "success", label: "Success URL (הצלחה)", val: config.successRedirectUrl },
                { key: "fail", label: "Fail URL (כישלון)", val: config.failRedirectUrl },
                { key: "notify", label: "Notify / Webhook URL", val: config.webhookUrl },
              ].map((u) => (
                <div key={u.key} className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs">
                  <span className="text-slate-400 font-medium">{u.label}:</span>
                  <div className="flex items-center gap-2">
                    <code className="text-indigo-300 font-mono" dir="ltr">{u.val}</code>
                    <button
                      type="button"
                      onClick={() => copyText(u.key, u.val)}
                      className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-200 hover:bg-slate-700"
                      title="העתק כתובת"
                    >
                      {copiedKey === u.key ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {activeTab === "crypto" && (
          <div className="mt-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <div>
                <div className="text-sm font-bold text-white">הפעלת תשלומי קריפטו ו-6 כספות באתר</div>
                <div className="text-xs text-slate-400">ניתוב רשתות אוטומטי מוגן (Base • Ethereum • Polygon • Arbitrum • Optimism) + מעבדת עושר, מחווני סיכון ומדריך משפטי מסונכרנים לענן</div>
              </div>
              <input
                type="checkbox"
                checked={config.crypto.enabled}
                onChange={(e) => setConfig({ ...config, crypto: { ...config.crypto, enabled: e.target.checked } })}
                className="h-5 w-5 accent-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {config.crypto.vaults.map((vault, idx) => (
                <div key={vault.id} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: vault.color }} />
                      {vault.nameHe}
                    </span>
                    <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={vault.enabled}
                        onChange={(e) => {
                          const nextVaults = [...config.crypto.vaults];
                          nextVaults[idx] = { ...vault, enabled: e.target.checked };
                          setConfig({ ...config, crypto: { ...config.crypto, vaults: nextVaults } });
                        }}
                        className="h-4 w-4 accent-indigo-500"
                      />
                      פעיל
                    </label>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      value={vault.address}
                      onChange={(e) => {
                        const nextVaults = [...config.crypto.vaults];
                        nextVaults[idx] = { ...vault, address: e.target.value.trim() };
                        setConfig({ ...config, crypto: { ...config.crypto, vaults: nextVaults } });
                      }}
                      placeholder="0x... הדבק כתובת כספת"
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white font-mono"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        pasteIntoField((val) => {
                          const nextVaults = [...config.crypto.vaults];
                          nextVaults[idx] = { ...vault, address: val };
                          setConfig({ ...config, crypto: { ...config.crypto, vaults: nextVaults } });
                        })
                      }
                      className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-slate-200 hover:bg-slate-700"
                      title="הדבק כתובת כספת מהלוח"
                    >
                      <ClipboardPaste className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-400">רשת ברירת מחדל:</span>
                    <select
                      value={vault.chainId}
                      onChange={(e) => {
                        const cid = Number(e.target.value);
                        const nextVaults = [...config.crypto.vaults];
                        nextVaults[idx] = {
                          ...vault,
                          chainId: cid,
                          chainName: SUPPORTED_WEB3_CHAINS[cid]?.name || `Chain #${cid}`,
                        };
                        setConfig({ ...config, crypto: { ...config.crypto, vaults: nextVaults } });
                      }}
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white"
                    >
                      {Object.entries(SUPPORTED_WEB3_CHAINS).map(([cid, meta]) => (
                        <option key={cid} value={cid}>
                          {meta.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>

            <CryptoVaultsManager vaults={config.crypto.vaults} acceptedTokens={config.crypto.acceptedTokens} compact />
          </div>
        )}
        <Web3AdminMonitorCard />
        {activeTab === "myvault" && (
          <div className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {[
                { key: "enabled", label: "הפעלת כספת My-Vault באתר" },
                { key: "allowCloudSync", label: "סנכרון ענן למשתמשים (Supabase)" },
                { key: "enforceAes256", label: "אכיפת הצפנת AES-256-GCM" },
              ].map((opt) => (
                <label key={opt.key} className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-4 cursor-pointer">
                  <span className="text-xs font-bold text-white">{opt.label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean((config.myVault || DEFAULT_MY_VAULT_ADMIN)[opt.key as keyof typeof DEFAULT_MY_VAULT_ADMIN])}
                    onChange={(e) => setConfig({ ...config, myVault: { ...(config.myVault || DEFAULT_MY_VAULT_ADMIN), [opt.key]: e.target.checked } })}
                    className="h-5 w-5 accent-indigo-500"
                  />
                </label>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <label className="block text-xs font-bold text-slate-300 mb-1">מכסת פריטים חינמית למשתמש</label>
                <input
                  type="number"
                  value={(config.myVault || DEFAULT_MY_VAULT_ADMIN).freeItemsLimit}
                  onChange={(e) => setConfig({ ...config, myVault: { ...(config.myVault || DEFAULT_MY_VAULT_ADMIN), freeItemsLimit: Number(e.target.value) } })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <label className="block text-xs font-bold text-slate-300 mb-1">כותרת באנר בכספת My-Vault</label>
                <input
                  type="text"
                  value={(config.myVault || DEFAULT_MY_VAULT_ADMIN).announcementBanner}
                  onChange={(e) => setConfig({ ...config, myVault: { ...(config.myVault || DEFAULT_MY_VAULT_ADMIN), announcementBanner: e.target.value } })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === "pricing" && (
          <div className="mt-5 space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <label className="block text-xs font-bold text-slate-300 mb-1">מכסת שימוש חינמית יומית (כללית)</label>
                <input
                  type="number"
                  value={config.freeDailyGlobalLimit}
                  onChange={(e) => setConfig({ ...config, freeDailyGlobalLimit: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <label className="block text-xs font-bold text-slate-300 mb-1">מחיר מנוי חודשי ללא הגבלה (₪)</label>
                <input
                  type="number"
                  value={config.monthlyPriceIls}
                  onChange={(e) => setConfig({ ...config, monthlyPriceIls: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <label className="block text-xs font-bold text-slate-300 mb-1">מחיר חבילת הכל כלול חד-פעמית (₪)</label>
                <input
                  type="number"
                  value={config.oneTimeAllAccessIls}
                  onChange={(e) => setConfig({ ...config, oneTimeAllAccessIls: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div className="space-y-3">
              {Object.values(config.toolPricing).map((rule) => (
                <div key={rule.slug} className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-800 bg-slate-900/50 p-4 md:grid-cols-12 items-center">
                  <div className="md:col-span-4 text-xs font-bold text-white">{rule.label}</div>
                  <div className="md:col-span-2">
                    <input
                      type="number"
                      value={rule.freeDailyLimit}
                      onChange={(e) => setConfig({ ...config, toolPricing: { ...config.toolPricing, [rule.slug]: { ...rule, freeDailyLimit: Number(e.target.value) } } })}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                      title="מכסה יומית חינם"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <input
                      type="number"
                      value={rule.oneTimePriceIls}
                      onChange={(e) => setConfig({ ...config, toolPricing: { ...config.toolPricing, [rule.slug]: { ...rule, oneTimePriceIls: Number(e.target.value) } } })}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                      title="מחיר חד-פעמי בש״ח"
                    />
                  </div>
                  <div className="md:col-span-3 flex gap-1.5">
                    <input
                      type="url"
                      dir="ltr"
                      value={rule.checkoutUrl}
                      onChange={(e) => setConfig({ ...config, toolPricing: { ...config.toolPricing, [rule.slug]: { ...rule, checkoutUrl: e.target.value } } })}
                      placeholder="קישור סליקה לכלי"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white font-mono"
                    />
                  </div>
                  <div className="md:col-span-1 flex justify-end">
                    <input
                      type="checkbox"
                      checked={rule.enabled}
                      onChange={(e) => setConfig({ ...config, toolPricing: { ...config.toolPricing, [rule.slug]: { ...rule, enabled: e.target.checked } } })}
                      className="h-4 w-4 accent-indigo-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "assets" && (<BrandAssetsStudioCard registry={brandAssets} onChange={setBrandAssets} />)}
        <AdminSecurityRadarPanel onSyncAudit={(summary) => { const nextPayload = { ...cachedPayload, securityAudit: summary }; setCachedPayload(nextPayload); fetch("/api/admin/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ payload: nextPayload }) }).catch(() => {}); }} />

        {activeTab === "guide" && (
          <div className="mt-5 space-y-5 text-xs text-slate-300">
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4 space-y-2">
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                מדריך פתיחת מסוף סליקה לעוסק פטור (טרנזילה / משולם / מורנינג)
              </div>
              <ol className="list-decimal list-inside space-y-1.5 text-slate-300 leading-relaxed">
                <li><strong>מסמכים להכנה:</strong> תעודת עוסק פטור מרשות המסים + אישור ניהול חשבון בנק (או צילום צ׳ק) + צילום ת״ז.</li>
                <li><strong>מה לבקש מהנציג:</strong> מסוף סליקה אינטרנטי לעוסק פטור (הפקת <strong>קבלה בלבד ללא מע״מ</strong>), הפעלת תשלום ב-<strong>Bit</strong>, והוראת קבע למנויים חודשיים.</li>
                <li><strong>בטרנזילה (Tranzila):</strong> בקש <code>Terminal Name</code>, מפתח <code>TranzilaPW</code> וקישור לדף תשלום מאובטח (Hosted Payment Page).</li>
                <li><strong>חיבור מיידי באתר:</strong> חזור לטאב 1, הדבק את שם המסוף וקישורי התשלום, כבה את <code>Sandbox Mode</code> ולחץ על <strong>״שמור וסנכרן לכל האתר״</strong>.</li>
              </ol>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}