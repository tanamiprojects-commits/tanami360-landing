"use client";
import React, { useEffect, useState } from "react";
import { CORE_AFF_NETWORKS, generateSmartSlug, buildMultiChannelAdCopy } from "@/lib/proofcraft/affiliate-store";
import { DollarSign, Link2, Copy, Check, ExternalLink, Plus, Trash2, ShieldCheck, Megaphone } from "lucide-react";

interface SavedAffItem {
  id: string;
  networkSlug: string;
  networkName: string;
  title: string;
  slug: string;
  targetUrl: string;
  trackingId: string;
  adCopy: string;
  createdAt: string;
}

const STORAGE_KEY = "tanami_affiliate_portfolio_v1";

export default function ProofCraftAffiliateHub() {
  const [selectedSlug, setSelectedSlug] = useState<string>(CORE_AFF_NETWORKS[0]?.slug || "");
  const [productTitle, setProductTitle] = useState("");
  const [targetUrl, setTargetUrl] = useState("");
  const [trackingId, setTrackingId] = useState("");
  const [benefitText, setBenefitText] = useState("");
  const [savedLinks, setSavedLinks] = useState<SavedAffItem[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setSavedLinks(JSON.parse(raw));
    } catch {}
  }, []);

  const activeNet = CORE_AFF_NETWORKS.find((n) => n.slug === selectedSlug) || CORE_AFF_NETWORKS[0];

  const handleCreateLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productTitle.trim() || !targetUrl.trim() || !activeNet) return;

    const smartSlug = generateSmartSlug(productTitle);
    const adObj = buildMultiChannelAdCopy({
      title: productTitle.trim(),
      price: activeNet.commission_range,
      benefit: benefitText.trim() || activeNet.threshold_he,
      smartUrl: targetUrl.trim(),
      isAmazon: activeNet.slug === "amazon",
      isHe: true,
    });

    const newItem: SavedAffItem = {
      id: `aff_${Date.now()}`,
      networkSlug: activeNet.slug,
      networkName: activeNet.name_he,
      title: productTitle.trim(),
      slug: smartSlug,
      targetUrl: targetUrl.trim(),
      trackingId: trackingId.trim(),
      adCopy: [adObj.whatsapp, adObj.facebook, adObj.tiktok].join("\n\n---\n\n"),
      createdAt: new Date().toLocaleDateString("he-IL"),
    };

    const next = [newItem, ...savedLinks];
    setSavedLinks(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
    setProductTitle("");
    setTargetUrl("");
    setBenefitText("");
  };

  const handleDelete = (id: string) => {
    const next = savedLinks.filter((x) => x.id !== id);
    setSavedLinks(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-800 pb-5">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 mb-2">
          <DollarSign className="w-3.5 h-3.5" /> מנוע הכנסות ותיק קישורים שיתופיים (Affiliate Hub)
        </span>
        <h2 className="text-xl sm:text-2xl font-extrabold text-white">בניית תיק קישורים שיתופיים וטקסטים שיווקיים רב-ערוציים</h2>
        <p className="text-xs sm:text-sm text-slate-300 mt-1">
          בחר רשת שותפים מאומתת, הזן את פרטי המוצר והקישור האישי שלך, והפק מיד קישור חכם עם נוסחי פרסום מוכנים לוואטסאפ, פייסבוק וטיקטוק.
        </p>
      </div>

      {/* בחירת רשת שותפים */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CORE_AFF_NETWORKS.map((net) => {
          const isSel = net.slug === selectedSlug;
          return (
            <div
              key={net.slug}
              onClick={() => setSelectedSlug(net.slug)}
              className={`cursor-pointer rounded-2xl p-4 border transition flex flex-col justify-between space-y-2 ${isSel ? "bg-slate-900 border-emerald-500 shadow-lg shadow-emerald-500/10" : "bg-slate-900/60 border-slate-800 hover:border-slate-700"}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300">
                  עמלה: {net.commission_range}
                </span>
                <a href={net.signup_url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300 font-bold">
                  <span>הרשמה לרשת</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <h3 className="text-base font-extrabold text-white">{net.name_he}</h3>
              <p className="text-xs text-slate-300">סף תשלום: {net.threshold_he} · חלון עוגייה: {net.cookie_window}</p>
            </div>
          );
        })}
      </div>

      {/* טופס יצירת קישור שיתופי */}
      {activeNet && (
        <form onSubmit={handleCreateLink} className="rounded-3xl bg-slate-900/90 border border-slate-700 p-6 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Link2 className="w-4 h-4 text-sky-400" /> יצירת קישור שיתופי חדש עבור: <span className="text-emerald-400">{activeNet.name_he}</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-200 mb-1">שם המוצר או השירות המקודם *</label>
              <input type="text" required value={productTitle} onChange={(e) => setProductTitle(e.target.value)} placeholder="לדוגמה: חבילת אחסון בענן או כלי AI" className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-600 text-sm text-white focus:border-sky-400 outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-200 mb-1">{activeNet.tracking_id_label_he || "מזהה שותף / Tracking ID"}</label>
              <input type="text" value={trackingId} onChange={(e) => setTrackingId(e.target.value)} placeholder="הזן מזהה שותף (אופציונלי)" className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-600 text-sm text-white focus:border-sky-400 outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-200 mb-1">קישור שותפים מלא (Affiliate URL) *</label>
              <input type="url" dir="ltr" required value={targetUrl} onChange={(e) => setTargetUrl(e.target.value)} placeholder="https://..." className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-600 text-sm text-white focus:border-sky-400 outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-200 mb-1">יתרון מרכזי / הצעת ערך ללקוח</label>
              <input type="text" value={benefitText} onChange={(e) => setBenefitText(e.target.value)} placeholder="לדוגמה: חיסכון של 50% בעלויות הקמה" className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-600 text-sm text-white focus:border-sky-400 outline-none" />
            </div>
          </div>

          {activeNet.disclose_required && (
            <div className="flex items-center gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-2.5">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>גילוי נאות מחייב: בעת שיתוף הקישור יש לציין שמדובר בקישור שותפים (Affiliate Link) בהתאם לכללי הרשת.</span>
            </div>
          )}

          <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold transition">
            <Plus className="w-4 h-4" /> שמירת קישור והפקת טקסטים לשיווק
          </button>
        </form>
      )}

      {/* רשימת הקישורים והמודעות שנוצרו */}
      {savedLinks.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-amber-400" /> תיק הקישורים השיתופיים והמודעות שלך ({savedLinks.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedLinks.map((item) => (
              <div key={item.id} className="rounded-2xl bg-slate-900/90 border border-emerald-500/30 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-emerald-400">{item.networkName}</span>
                    <h4 className="text-sm font-extrabold text-white">{item.title}</h4>
                  </div>
                  <button type="button" onClick={() => handleDelete(item.id)} className="text-slate-400 hover:text-rose-400 p-1" aria-label="מחק">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <pre className="whitespace-pre-wrap text-xs text-slate-200 bg-slate-950 p-3 rounded-xl border border-slate-800 max-h-40 overflow-y-auto font-sans">
                  {item.adCopy}
                </pre>
                <div className="flex items-center gap-2 pt-1">
                  <button type="button" onClick={() => handleCopy(item.id, item.adCopy)} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold">
                    {copiedId === item.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === item.id ? "הועתק ללוח!" : "העתק מודעות רב-ערוציות"}</span>
                  </button>
                  <a href={item.targetUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold hover:bg-slate-700">
                    <span>פתיחת קישור</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}