"use client";
import React, { useEffect, useState } from "react";
import { ShieldCheck, Check, X, Trash2, CreditCard, Link2, Save, Star, PlusCircle, Sliders, Building2 } from "lucide-react";
import AnalyticsControlCard from "./AnalyticsControlCard";
import type { VerifiedReview } from "./SocialProofHub";
import {
  DEFAULT_EXTENDED_MONETIZATION,
  DEFAULT_TOOL_PRICING,
  type ExtendedMonetizationConfig,
  type IsraeliProviderId,
} from "@/lib/tanami/usage-and-billing";

const ISRAELI_PROVIDERS: { id: IsraeliProviderId; name: string; hint: string }[] = [
  { id: "meshulam", name: "Meshulam / Grow (משולם)", hint: "תומך באשראי, Bit, Apple Pay והוראות קבע" },
  { id: "cardcom", name: "CardCom (קארדקום)", hint: "סליקה ישראלית + הפקת חשבוניות אוטומטית" },
  { id: "tranzila", name: "Tranzila (טרנזילה)", hint: "סליקת אשראי וביט לעסקים בישראל" },
  { id: "payplus", name: "PayPlus (פייפלוס)", hint: "דפי תשלום ממותגים בעברית ו-Webhooks" },
  { id: "morning", name: "Morning (חשבונית ירוקה)", hint: "קישורי תשלום והפקת מסמכים לעוסק פטור/מורשה" },
  { id: "stripe", name: "Stripe (בינלאומי)", hint: "תשלומים גלובליים במט״ח ובשקלים" },
  { id: "custom", name: "ספק מותאם אישית / קישור חיצוני", hint: "כל כתובת סליקה חיצונית" },
];

export default function TrustAndMonetizationAdmin() {
  const [reviews, setReviews] = useState<VerifiedReview[]>([]);
  const [config, setConfig] = useState<ExtendedMonetizationConfig>(DEFAULT_EXTENDED_MONETIZATION);
  const [cachedPayload, setCachedPayload] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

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
        if (p.monetizationConfig) {
          setConfig({
            ...DEFAULT_EXTENDED_MONETIZATION,
            ...p.monetizationConfig,
            toolPricing: {
              ...DEFAULT_TOOL_PRICING,
              ...(p.monetizationConfig.toolPricing || {}),
            },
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
      const mergedPayload = {
        ...cachedPayload,
        reviews: nextReviews,
        monetizationConfig: nextConfig,
      };

      const saveRes = await fetch("/api/admin/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload: mergedPayload }),
      });

      if (saveRes.ok) {
        setCachedPayload(mergedPayload);
        setStatusMsg("הגדרות המוניטיזציה, הסליקה הישראלית והכלים נשמרו וסונכרנו לענן בהצלחה!");
      } else {
        setStatusMsg("שגיאה בסנכרון מול השרת. ודא שאתה מחובר לחשבון המנהל.");
      }
    } catch {
      setStatusMsg("שגיאת תקשורת מול שרת הסנכרון.");
    } finally {
      setSaving(false);
    }
  };

  const updateToolRule = (slug: string, field: "freeDailyLimit" | "oneTimePriceIls" | "checkoutUrl" | "enabled", value: string | number | boolean) => {
    const current = config.toolPricing[slug] || DEFAULT_TOOL_PRICING[slug];
    setConfig({
      ...config,
      toolPricing: {
        ...config.toolPricing,
        [slug]: {
          ...current,
          [field]: value,
        },
      },
    });
  };

  const updateReviewStatus = (id: string, status: "approved" | "rejected") => {
    const next = reviews.map((r) => (r.id === id ? { ...r, status } : r));
    setReviews(next);
    syncToCloud(next, config);
  };

  const deleteReview = (id: string) => {
    const next = reviews.filter((r) => r.id !== id);
    setReviews(next);
    syncToCloud(next, config);
  };

  const handleAddVerifiedReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAuthor.trim() || !newText.trim()) return;
    const item: VerifiedReview = {
      id: `rev_${Date.now()}`,
      authorName: newAuthor.trim(),
      roleOrCompany: newRole.trim() || "לקוח עסקי מאומת",
      toolUsed: newTool,
      content: newText.trim(),
      rating: 5,
      status: "approved",
      createdAt: new Date().toISOString(),
    };
    const next = [item, ...reviews];
    setReviews(next);
    setNewAuthor("");
    setNewRole("");
    setNewText("");
    syncToCloud(next, config);
  };

  if (loading) {
    return <div className="p-8 text-center text-sm text-slate-400">טוען נתוני מוניטיזציה, סליקה ואמינות...</div>;
  }

  const activeProvider = ISRAELI_PROVIDERS.find((p) => p.id === config.providerId) || ISRAELI_PROVIDERS[0];

  return (
    <div className="space-y-8">
      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs sm:text-sm font-bold">
          {statusMsg}
        </div>
      )}

      <div className="rounded-3xl bg-slate-900/80 border border-amber-500/30 p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-amber-400" /> מנוע סליקה ישראלי ומוניטיזציה (Plug & Play ללא שינוי קוד)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              הכן את המערכת מראש או חבר מסוף סליקה ישראלי בכל רגע — כפתורי השדרוג, המכסות החינמיות ותמחור הכלים יפעלו מיד בכל האתר.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 cursor-pointer bg-slate-950 px-3.5 py-2 rounded-xl border border-slate-800">
              <input
                type="checkbox"
                checked={config.sandboxMode}
                onChange={(e) => setConfig({ ...config, sandboxMode: e.target.checked })}
                className="accent-sky-500 w-4 h-4"
              />
              <span className="text-xs font-bold text-sky-300">{config.sandboxMode ? "מצב בדיקות (Sandbox)" : "מצב אמת (Live)"}</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer bg-slate-950 px-3.5 py-2 rounded-xl border border-slate-800">
              <input
                type="checkbox"
                checked={config.enabled}
                onChange={(e) => setConfig({ ...config, enabled: e.target.checked })}
                className="accent-emerald-500 w-4 h-4"
              />
              <span className="text-xs font-bold text-white">{config.enabled ? "מוניטיזציה פעילה באוויר" : "מצב חינמי מלא (הכן לעתיד)"}</span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
          <div>
            <label className="block text-xs text-slate-300 mb-1 flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-amber-400" /> ספק סליקה ישראלי / בינלאומי
            </label>
            <select
              value={config.providerId}
              onChange={(e) => {
                const id = e.target.value as IsraeliProviderId;
                const found = ISRAELI_PROVIDERS.find((x) => x.id === id);
                setConfig({ ...config, providerId: id, providerName: found?.name || id });
              }}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
            >
              {ISRAELI_PROVIDERS.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <p className="text-[11px] text-slate-400 mt-1">{activeProvider.hint}</p>
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">מספר מסוף / מזהה עסק (Terminal ID)</label>
            <input
              type="text"
              dir="ltr"
              value={config.terminalId}
              onChange={(e) => setConfig({ ...config, terminalId: e.target.value })}
              placeholder="לדוגמה: 109482 / PageCode"
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">מפתח API ציבורי / טוקן סליקה</label>
            <input
              type="password"
              dir="ltr"
              value={config.apiPublicKey}
              onChange={(e) => setConfig({ ...config, apiPublicKey: e.target.value })}
              placeholder="pk_live_... או מפתח ספק"
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs text-slate-300 mb-1">שם המסלול הראשי</label>
            <input
              type="text"
              value={config.planName}
              onChange={(e) => setConfig({ ...config, planName: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">מנוי חודשי ללא הגבלה (₪)</label>
            <input
              type="number"
              value={config.monthlyPriceIls}
              onChange={(e) => setConfig({ ...config, monthlyPriceIls: Number(e.target.value) })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">רישיון לכל החיים / חד-פעמי (₪)</label>
            <input
              type="number"
              value={config.oneTimeAllAccessIls}
              onChange={(e) => setConfig({ ...config, oneTimeAllAccessIls: Number(e.target.value) })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">מכסה חינמית יומית ברירת מחדל</label>
            <input
              type="number"
              min={1}
              value={config.freeDailyGlobalLimit}
              onChange={(e) => setConfig({ ...config, freeDailyGlobalLimit: Number(e.target.value) })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-slate-300 mb-1 flex items-center gap-1"><Link2 className="w-3.5 h-3.5 text-sky-400" /> קישור דף סליקה ראשי (מנוי Pro)</label>
            <input
              type="url"
              dir="ltr"
              value={config.checkoutUrl}
              onChange={(e) => setConfig({ ...config, checkoutUrl: e.target.value })}
              placeholder="https://meshulam.co.il..."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">Webhook לאישור תשלום ופתיחת גישה</label>
            <input
              type="url"
              dir="ltr"
              value={config.webhookUrl}
              onChange={(e) => setConfig({ ...config, webhookUrl: e.target.value })}
              placeholder="https://make.com..."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">מזהה Google Analytics 4 (נטען אוטומטית באתר)</label>
            <input
              type="text"
              dir="ltr"
              value={config.analyticsId}
              onChange={(e) => setConfig({ ...config, analyticsId: e.target.value })}
              placeholder="G-XXXXXXXXXX"
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-800">
          <h3 className="text-sm font-extrabold text-amber-300 flex items-center gap-1.5">
            <Sliders className="w-4 h-4" /> תמחור פרטני ומכסת שימוש חינמית לכל כלי בנפרד
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 px-2">שם הכלי</th>
                  <th className="py-2 px-2">הגבלת Freemium</th>
                  <th className="py-2 px-2">שימושים חינם ביום</th>
                  <th className="py-2 px-2">מחיר רכישה פרטנית (₪)</th>
                  <th className="py-2 px-2">קישור סליקה ייעודי לכלי</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {Object.values(config.toolPricing).map((rule) => (
                  <tr key={rule.slug}>
                    <td className="py-2.5 px-2 font-bold text-white">{rule.label}</td>
                    <td className="py-2.5 px-2">
                      <input type="checkbox" checked={rule.enabled} onChange={(e) => updateToolRule(rule.slug, "enabled", e.target.checked)} className="accent-amber-500 w-4 h-4" />
                    </td>
                    <td className="py-2.5 px-2">
                      <input type="number" min={0} value={rule.freeDailyLimit} onChange={(e) => updateToolRule(rule.slug, "freeDailyLimit", Number(e.target.value))} className="w-20 px-2 py-1 rounded-lg bg-slate-950 border border-slate-700 text-white" />
                    </td>
                    <td className="py-2.5 px-2">
                      <input type="number" min={0} value={rule.oneTimePriceIls} onChange={(e) => updateToolRule(rule.slug, "oneTimePriceIls", Number(e.target.value))} className="w-24 px-2 py-1 rounded-lg bg-slate-950 border border-slate-700 text-white" />
                    </td>
                    <td className="py-2.5 px-2">
                      <input type="url" dir="ltr" value={rule.checkoutUrl} onChange={(e) => updateToolRule(rule.slug, "checkoutUrl", e.target.value)} placeholder="קישור סליקה לכלי..." className="w-full min-w-[180px] px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-white" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <button type="button" disabled={saving} onClick={() => syncToCloud(reviews, config)} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm transition disabled:opacity-50">
          <Save className="w-4 h-4" />
          <span>{saving ? "שומר ומסנכרן לענן..." : "שמירת הגדרות הסליקה, התמחור וה-GA4 לענן"}</span>
        </button>
      </div>

            <AnalyticsControlCard
        analyticsId={config.analyticsId}
        onChangeAnalyticsId={(nextId) => setConfig({ ...config, analyticsId: nextId })}
        onQuickSave={() => syncToCloud(reviews, config)}
        saving={saving}
      />

      <div className="rounded-3xl bg-slate-900/80 border border-emerald-500/30 p-6 space-y-6">
        <div className="border-b border-slate-800 pb-4">
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" /> מרכז אימות המלצות והוכחה חברתית ({reviews.length})
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">רק חוות דעת בסטטוס &quot;מאושר&quot; מוצגות לציבור באתר.</p>
        </div>

        <form onSubmit={handleAddVerifiedReview} className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-950/70 p-4 rounded-2xl border border-slate-800">
          <input type="text" required value={newAuthor} onChange={(e) => setNewAuthor(e.target.value)} placeholder="שם הלקוח / הממליץ *" className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white" />
          <input type="text" value={newRole} onChange={(e) => setNewRole(e.target.value)} placeholder="תפקיד / חברה" className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white" />
          <input type="text" required value={newText} onChange={(e) => setNewText(e.target.value)} placeholder="תוכן ההמלצה המאומתת *" className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white" />
          <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold">
            <PlusCircle className="w-4 h-4" />
            <span>הוסף ופרסם מיד</span>
          </button>
        </form>

        <div className="space-y-3">
          {reviews.map((rev) => (
            <div key={rev.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-white">{rev.authorName}</span>
                  <span className="text-slate-400">({rev.roleOrCompany})</span>
                  <span className="inline-flex items-center gap-0.5 text-amber-400 font-bold"><Star className="w-3.5 h-3.5 fill-amber-400" /> {rev.rating}</span>
                </div>
                <p className="text-xs text-slate-300">{rev.content}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button type="button" onClick={() => updateReviewStatus(rev.id, "approved")} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600/20 text-emerald-300 text-xs font-bold"><Check className="w-3.5 h-3.5" /> אשר</button>
                <button type="button" onClick={() => updateReviewStatus(rev.id, "rejected")} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-600/20 text-amber-300 text-xs font-bold"><X className="w-3.5 h-3.5" /> הסתר</button>
                <button type="button" onClick={() => deleteReview(rev.id)} className="p-1.5 rounded-lg bg-rose-600/20 text-rose-300" aria-label="מחק"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}