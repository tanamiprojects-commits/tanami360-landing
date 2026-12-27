"use client";
import React, { useEffect, useState } from "react";
import { ShieldCheck, Check, X, Trash2, CreditCard, Link2, Save, Star, PlusCircle, Sparkles } from "lucide-react";
import type { VerifiedReview } from "./SocialProofHub";

export interface MonetizationConfig {
  enabled: boolean;
  planName: string;
  monthlyPriceIls: number;
  providerName: string;
  checkoutUrl: string;
  ctaLabel: string;
  webhookUrl: string;
  analyticsId: string;
}

const DEFAULT_MONETIZATION: MonetizationConfig = {
  enabled: false,
  planName: "Tanami360 Pro",
  monthlyPriceIls: 79,
  providerName: "Stripe / Meshulam / CardCom",
  checkoutUrl: "",
  ctaLabel: "שדרוג למסלול Pro ללא הגבלה",
  webhookUrl: "",
  analyticsId: "",
};

export default function TrustAndMonetizationAdmin() {
  const [reviews, setReviews] = useState<VerifiedReview[]>([]);
  const [config, setConfig] = useState<MonetizationConfig>(DEFAULT_MONETIZATION); const [cachedPayload, setCachedPayload] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // הוספת ביקורת / מקרה בוחן ידני ע"י מנהל
  const [newAuthor, setNewAuthor] = useState("");
  const [newRole, setNewRole] = useState("");
  const [newTool, setNewTool] = useState("SmartForm AI — מילוי טפסים ו-PDF");
  const [newText, setNewText] = useState("");

  useEffect(() => {
    fetch("/api/admin/sync")
      .then((r) => r.json())
      .then((data) => {
        const p = data?.payload || {}; setCachedPayload(p);
        if (Array.isArray(p.reviews)) setReviews(p.reviews);
        if (p.monetizationConfig) setConfig({ ...DEFAULT_MONETIZATION, ...p.monetizationConfig });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const syncToCloud = async (nextReviews: VerifiedReview[], nextConfig: MonetizationConfig) => {
    setSaving(true);
    setStatusMsg(null);
    try {
      const currentRes = await fetch("/api/admin/sync");
      const currentData = await currentRes.json();
      const basePayload = currentData?.payload || {};

      const mergedPayload = {
        ...basePayload,
        reviews: nextReviews,
        monetizationConfig: nextConfig,
      };

      const saveRes = await fetch("/api/admin/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload: mergedPayload }),
      });

      if (saveRes.ok) {
        setStatusMsg("נשמר וסונכרן לענן בהצלחה! השינויים פעילים כעת בכל האתר.");
      } else {
        setStatusMsg("שגיאה בסנכרון מול השרת. ודא שאתה מחובר לחשבון המנהל.");
      }
    } catch {
      setStatusMsg("שגיאת תקשורת מול שרת הסנכרון.");
    } finally {
      setSaving(false);
    }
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
    return <div className="p-8 text-center text-sm text-slate-400">טוען נתוני אמינות ומוניטיזציה מהענן...</div>;
  }

  return (
    <div className="space-y-8">
      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs sm:text-sm font-bold">
          {statusMsg}
        </div>
      )}

      {/* חלק 1: הגדרות מוניטיזציה, סליקה ואינטגרציות ללא קוד */}
      <div className="rounded-3xl bg-slate-900/80 border border-amber-500/30 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-amber-400" /> מנוע מוניטיזציה, סליקה ושירותים חיצוניים (No-Code)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              הזן כאן קישור סליקה חיצוני (Stripe / Meshulam / CardCom / PayBox) או מפתחות אינטגרציה — הכפתורים יופעלו אוטומטית באזור האישי ובאתר ללא שינוי קוד.
            </p>
          </div>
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-slate-300 mb-1">שם המסלול בתשלום</label>
            <input
              type="text"
              value={config.planName}
              onChange={(e) => setConfig({ ...config, planName: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">מחיר חודשי (₪)</label>
            <input
              type="number"
              value={config.monthlyPriceIls}
              onChange={(e) => setConfig({ ...config, monthlyPriceIls: Number(e.target.value) })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">טקסט כפתור השדרוג (CTA)</label>
            <input
              type="text"
              value={config.ctaLabel}
              onChange={(e) => setConfig({ ...config, ctaLabel: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-slate-300 mb-1 flex items-center gap-1"><Link2 className="w-3.5 h-3.5 text-sky-400" /> קישור דף סליקה (Stripe / Meshulam / CardCom)</label>
            <input
              type="url"
              dir="ltr"
              value={config.checkoutUrl}
              onChange={(e) => setConfig({ ...config, checkoutUrl: e.target.value })}
              placeholder="https://stripe.com..."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">Webhook חיצוני (Make / Zapier / CRM)</label>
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
            <label className="block text-xs text-slate-300 mb-1">מזהה אנליטיקה / פיקסל (GA4 / Tag ID)</label>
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

        <button
          type="button"
          disabled={saving}
          onClick={() => syncToCloud(reviews, config)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm transition disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? "שומר ומסנכרן..." : "שמירת הגדרות כלכליות ואינטגרציות לענן"}</span>
        </button>
      </div>

      {/* חלק 2: ניהול ואישור הוכחה חברתית וביקורות משתמשים */}
      <div className="rounded-3xl bg-slate-900/80 border border-emerald-500/30 p-6 space-y-6">
        <div className="border-b border-slate-800 pb-4">
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" /> מרכז אימות המלצות והוכחה חברתית ({reviews.length})
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            רק חוות דעת בסטטוס &quot;מאושר&quot; מוצגות לציבור באתר. ניתן לאשר פניות נכנסות ממשתמשים או להוסיף המלצת לקוח מאומתת.
          </p>
        </div>

        {/* הוספה מהירה של המלצה מאומתת */}
        <form onSubmit={handleAddVerifiedReview} className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-950/70 p-4 rounded-2xl border border-slate-800">
          <input
            type="text"
            required
            value={newAuthor}
            onChange={(e) => setNewAuthor(e.target.value)}
            placeholder="שם הלקוח / הממליץ *"
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
          />
          <input
            type="text"
            value={newRole}
            onChange={(e) => setNewRole(e.target.value)}
            placeholder="תפקיד / חברה"
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
          />
          <input
            type="text"
            required
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            placeholder="תוכן ההמלצה המאומתת *"
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
          >
            <PlusCircle className="w-4 h-4" />
            <span>הוסף ופרסם מיד</span>
          </button>
        </form>

        <div className="space-y-3">
          {reviews.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-6">
              עדיין לא התקבלו חוות דעת ממשתמשים. ברגע שמשתמש ישלח משוב באתר, הוא יופיע כאן לאישור.
            </p>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-950/70 border border-slate-800"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-white">{rev.authorName}</span>
                    <span className="text-slate-400">({rev.roleOrCompany})</span>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${rev.status === "approved" ? "bg-emerald-500/15 text-emerald-300" : rev.status === "rejected" ? "bg-rose-500/15 text-rose-300" : "bg-amber-500/15 text-amber-300"}`}>
                      {rev.status === "approved" ? "מאושר באוויר" : rev.status === "rejected" ? "נדחה" : "ממתין לאישור"}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-amber-400 font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-400" /> {rev.rating}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">{rev.content}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateReviewStatus(rev.id, "approved")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-300 text-xs font-bold"
                  >
                    <Check className="w-3.5 h-3.5" /> אשר
                  </button>
                  <button
                    type="button"
                    onClick={() => updateReviewStatus(rev.id, "rejected")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-600/20 hover:bg-amber-600/40 text-amber-300 text-xs font-bold"
                  >
                    <X className="w-3.5 h-3.5" /> הסתר
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteReview(rev.id)}
                    className="p-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/40 text-rose-300"
                    aria-label="מחק"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}