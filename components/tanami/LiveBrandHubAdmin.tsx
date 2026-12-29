"use client";
import React, { useState, useEffect, useCallback } from "react";
import {
  Newspaper, Plug, MessageSquare, Plus, Trash2, CheckCircle2,
  Pin, RefreshCw, Eye, EyeOff, Sparkles, Globe, Send, Lock, Users
} from "lucide-react";
import {
  LiveBrandHubState, LiveContentItem, ApiConnectorConfig, CommunityPost,
  ContentPlacement, ConnectorCategory, DEFAULT_LIVE_BRAND_HUB, normalizeLiveBrandHub
} from "@/lib/tanami/live-brand-hub";

const PLACEMENT_LABELS: Record<ContentPlacement, string> = {
  "all": "כל דפי המותג (מומלץ)",
  "global-ticker": "באנר עדכונים עליון בלבד",
  "home-feed": "דף הבית הראשי",
  "tools-rail": "עמוד אולר הכלים (/tools)",
  "guides-hub": "עמוד המדריכים (/guides)",
};

export default function LiveBrandHubAdmin({ operatorMode = false }: { operatorMode?: boolean }) {
  const [hub, setHub] = useState<LiveBrandHubState>(DEFAULT_LIVE_BRAND_HUB);
  const [subTab, setSubTab] = useState<"content" | "connectors" | "community">("content");
  const [toast, setToast] = useState<string | null>(null);

  // Content editor form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [badge, setBadge] = useState("עדכון חי");
  const [placement, setPlacement] = useState<ContentPlacement>("all");
  const [ctaLabel, setCtaLabel] = useState("למעבר לכלי");
  const [ctaHref, setCtaHref] = useState("/tools");
  const [pinned, setPinned] = useState(false);

  // Custom API Connector Builder state
  const [newConnName, setNewConnName] = useState("");
  const [newConnCat, setNewConnCat] = useState<ConnectorCategory>("custom");
  const [newConnUrl, setNewConnUrl] = useState("");
  const [newConnMethod, setNewConnMethod] = useState<"GET" | "POST">("GET");
  const [newConnHeader, setNewConnHeader] = useState("Authorization");
  const [newConnKey, setNewConnKey] = useState("");
  const [testingId, setTestingId] = useState<string | null>(null);
  const [importedBatch, setImportedBatch] = useState<Array<{ title: string; summary: string; link: string; source: string }>>([]);

  // Community / Private note form
  const [noteTopic, setNoteTopic] = useState("משימת תוכן לצוות");
  const [noteText, setNoteText] = useState("");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const loadFromLocal = useCallback(() => {
    try {
      const raw = JSON.parse(localStorage.getItem("tanami_live_brand_hub") || "null");
      setHub(normalizeLiveBrandHub(raw));
    } catch {
      setHub(DEFAULT_LIVE_BRAND_HUB);
    }
  }, []);

  useEffect(() => {
    loadFromLocal();
    window.addEventListener("tanami:cloud-pulled", loadFromLocal);
    return () => window.removeEventListener("tanami:cloud-pulled", loadFromLocal);
  }, [loadFromLocal]);

  const persistHub = (next: LiveBrandHubState, notice?: string) => {
    setHub(next);
    localStorage.setItem("tanami_live_brand_hub", JSON.stringify(next));
    window.dispatchEvent(new Event("tanami:cloud-push"));
    if (notice) showToast(notice);
  };

  const resetContentForm = () => {
    setEditingId(null);
    setTitle("");
    setSummary("");
    setBody("");
    setBadge("עדכון חי");
    setPlacement("all");
    setCtaLabel("למעבר לכלי");
    setCtaHref("/tools");
    setPinned(false);
  };

  const handleSaveContent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const normTitle = title.trim().toLowerCase();
    const isDuplicate = hub.items.some(
      (item) => item.id !== editingId && item.title.trim().toLowerCase() === normTitle
    );
    if (isDuplicate) {
      showToast("כבר קיים פריט תוכן עם כותרת זהה — מנענו כפילות אוטומטית.");
      return;
    }

    if (editingId) {
      const updated = hub.items.map((item) =>
        item.id === editingId
          ? {
              ...item,
              title: title.trim(),
              summary: summary.trim() || title.trim(),
              body: body.trim() || summary.trim() || title.trim(),
              badge: badge.trim() || "עדכון חי",
              placement,
              ctaLabel: ctaLabel.trim(),
              ctaHref: ctaHref.trim() || "/tools",
              pinned,
              updatedAt: new Date().toISOString(),
            }
          : item
      );
      persistHub({ ...hub, items: updated }, "פריט התוכן עודכן וסונכרן לענן!");
    } else {
      const newItem: LiveContentItem = {
        id: `live_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: title.trim(),
        summary: summary.trim() || title.trim(),
        body: body.trim() || summary.trim() || title.trim(),
        badge: badge.trim() || "עדכון חי",
        placement,
        status: "published",
        pinned,
        ctaLabel: ctaLabel.trim(),
        ctaHref: ctaHref.trim() || "/tools",
        sourceName: operatorMode ? "עורך תוכן Tanami360" : "מערכת ניהול Tanami360",
        updatedAt: new Date().toISOString(),
      };
      persistHub({ ...hub, items: [newItem, ...hub.items] }, "התוכן פורסם באתר וסונכרן לשרת!");
    }
    resetContentForm();
  };

  const startEditItem = (item: LiveContentItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setSummary(item.summary);
    setBody(item.body);
    setBadge(item.badge);
    setPlacement(item.placement);
    setCtaLabel(item.ctaLabel || "");
    setCtaHref(item.ctaHref || "/tools");
    setPinned(item.pinned);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleItemStatus = (id: string) => {
    const nextItems = hub.items.map((it) =>
      it.id === id ? { ...it, status: it.status === "published" ? ("hidden" as const) : ("published" as const) } : it
    );
    persistHub({ ...hub, items: nextItems }, "סטטוס התצוגה עודכן.");
  };

  const toggleItemPin = (id: string) => {
    const nextItems = hub.items.map((it) => (it.id === id ? { ...it, pinned: !it.pinned } : it));
    persistHub({ ...hub, items: nextItems }, "עדיפות ההצגה עודכנה.");
  };

  const deleteItem = (id: string) => {
    persistHub({ ...hub, items: hub.items.filter((it) => it.id !== id) }, "הפריט הוסר וסונכרן.");
  };

  const updateConnector = (id: string, patch: Partial<ApiConnectorConfig>) => {
    const nextConnectors = hub.connectors.map((c) => (c.id === id ? { ...c, ...patch } : c));
    persistHub({ ...hub, connectors: nextConnectors });
  };

  const handleTestConnector = async (conn: ApiConnectorConfig) => {
    setTestingId(conn.id);
    try {
      const res = await fetch("/api/brand-hub/connector-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          endpointUrl: conn.endpointUrl,
          httpMethod: conn.httpMethod,
          apiKey: conn.apiKey,
          authHeaderName: conn.authHeaderName,
          category: conn.category,
        }),
      });
      const data = await res.json();
      updateConnector(conn.id, {
        lastTestedAt: new Date().toLocaleTimeString("he-IL"),
        lastTestOk: Boolean(data.ok),
        lastTestMessage: data.message || "הבדיקה הושלמה",
      });
      if (Array.isArray(data.importedPreviews) && data.importedPreviews.length > 0) {
        setImportedBatch(
          data.importedPreviews.map((p: { title: string; summary: string; link: string }) => ({
            ...p,
            source: conn.name,
          }))
        );
      }
      showToast(data.message || "בדיקת החיבור הושלמה");
    } catch {
      updateConnector(conn.id, {
        lastTestedAt: new Date().toLocaleTimeString("he-IL"),
        lastTestOk: false,
        lastTestMessage: "שגיאה בפנייה לשרת הבדיקה",
      });
    } finally {
      setTestingId(null);
    }
  };

  const importPreviewAsPublished = (preview: { title: string; summary: string; link: string; source: string }) => {
    const exists = hub.items.some((i) => i.title.trim().toLowerCase() === preview.title.trim().toLowerCase());
    if (exists) {
      showToast("כתבה זו כבר קיימת במאגר — נמנעה כפילות.");
      return;
    }
    const item: LiveContentItem = {
      id: `imp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: preview.title,
      summary: preview.summary,
      body: preview.summary,
      badge: "חדשות ועדכונים",
      placement: "guides-hub",
      status: "published",
      pinned: false,
      ctaLabel: "לקריאת המקור המלא",
      ctaHref: preview.link,
      sourceName: preview.source,
      updatedAt: new Date().toISOString(),
    };
    persistHub({ ...hub, items: [item, ...hub.items] }, "הכתבה יובאה ופורסמה במרכז המדריכים והחדשות!");
    setImportedBatch((prev) => prev.filter((x) => x.title !== preview.title));
  };

  const handleAddCustomConnector = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newConnName.trim() || !newConnUrl.trim()) return;
    const custom: ApiConnectorConfig = {
      id: `conn_custom_${Date.now()}`,
      name: newConnName.trim(),
      providerKey: `custom-${Date.now()}`,
      category: newConnCat,
      description: "חיבור API חיצוני מותאם אישית שהוגדר ישירות דרך מרכז השליטה ללא צורך בקוד.",
      isFreeTierIsrael: true,
      enabled: true,
      endpointUrl: newConnUrl.trim(),
      httpMethod: newConnMethod,
      apiKey: newConnKey.trim(),
      authHeaderName: newConnHeader.trim(),
      lastTestMessage: "נוצר בהצלחה — לחץ על בדיקת חיבור לאימות",
    };
    persistHub({ ...hub, connectors: [custom, ...hub.connectors] }, "שירות ה-API החדש נוסף וסונכרן לענן!");
    setNewConnName("");
    setNewConnUrl("");
    setNewConnKey("");
  };

  const handleAddPrivateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    const note: CommunityPost = {
      id: `priv_${Date.now()}`,
      authorName: operatorMode ? "עורך תוכן" : "מנהל ראשי",
      topic: noteTopic,
      message: noteText.trim(),
      visibility: "private",
      status: "approved",
      votes: 0,
      createdAt: new Date().toISOString(),
    };
    persistHub({ ...hub, communityPosts: [note, ...hub.communityPosts] }, "הערה פנימית נשמרה וסונכרנה לצוות.");
    setNoteText("");
  };

  const approvePostWithReply = (postId: string) => {
    const reply = replyDrafts[postId];
    const nextPosts = hub.communityPosts.map((p) =>
      p.id === postId
        ? { ...p, status: "approved" as const, adminReply: reply !== undefined ? reply : p.adminReply }
        : p
    );
    persistHub({ ...hub, communityPosts: nextPosts }, "הפנייה אושרה לפרסום ציבורי וסונכרנה!");
  };

  const deletePost = (postId: string) => {
    persistHub({ ...hub, communityPosts: hub.communityPosts.filter((p) => p.id !== postId) }, "הפנייה הוסרה.");
  };

  return (
    <div dir="rtl" className="space-y-6">
      {toast && (
        <div className="p-3.5 rounded-xl bg-emerald-950/90 border border-emerald-500/40 text-emerald-200 text-xs sm:text-sm font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubTab("content")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition ${subTab === "content" ? "bg-sky-600 text-white shadow" : "bg-slate-950 text-slate-300 border border-slate-800"}`}
          >
            <Newspaper className="w-4 h-4" /> ניהול תוכן חי וחדשות ({hub.items.length})
          </button>
          {!operatorMode && (
            <button
              type="button"
              onClick={() => setSubTab("connectors")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition ${subTab === "connectors" ? "bg-indigo-600 text-white shadow" : "bg-slate-950 text-slate-300 border border-slate-800"}`}
            >
              <Plug className="w-4 h-4" /> מרכז חיבורי API ושירותים חיצוניים ({hub.connectors.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => setSubTab("community")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition ${subTab === "community" ? "bg-emerald-600 text-white shadow" : "bg-slate-950 text-slate-300 border border-slate-800"}`}
          >
            <MessageSquare className="w-4 h-4" /> אינטראקציות, קהילה וצוות ({hub.communityPosts.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="inline-flex items-center gap-2 cursor-pointer text-slate-300 font-semibold">
            <input
              type="checkbox"
              checked={hub.tickerEnabled}
              onChange={(e) => persistHub({ ...hub, tickerEnabled: e.target.checked }, "הגדרת באנר עדכונים עודכנה.")}
              className="rounded accent-sky-500"
            />
            באנר עדכונים עליון פעיל
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer text-slate-300 font-semibold">
            <input
              type="checkbox"
              checked={hub.communityWidgetEnabled}
              onChange={(e) => persistHub({ ...hub, communityWidgetEnabled: e.target.checked }, "הגדרת תיבת קהילה עודכנה.")}
              className="rounded accent-emerald-500"
            />
            תיבת הצעות קהילה פעילה
          </label>
        </div>
      </div>

      {subTab === "content" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleSaveContent} className="lg:col-span-5 bg-slate-900/75 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-400" />
                {editingId ? "עריכת פריט תוכן קיים" : "פרסום עדכון, טיפ או כתבה חיה"}
              </h3>
              {editingId && (
                <button type="button" onClick={resetContentForm} className="text-xs text-slate-400 hover:text-white">
                  ביטול עריכה
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">כותרת ראשית (מוצגת בכרטיס ובבאנר)</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="לדוגמה: מדריך חדש — איך לחתום על חוזה PDF בדפדפן ב-30 שניות"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">תקציר קצר ומניע לפעולה</label>
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="תיאור תמציתי של הערך לגולש..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">תוכן מורחב (אופציונלי)</label>
              <textarea
                rows={3}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="הסבר מפורט, טיפים מקצועיים או הנחיות שימוש..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">מיקום הצגה באתר (ללא כפילויות)</label>
                <select
                  value={placement}
                  onChange={(e) => setPlacement(e.target.value as ContentPlacement)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {Object.entries(PLACEMENT_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>{label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">תגית קטגוריה</label>
                <input
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="עדכון חי / טיפ יומי / מדריך"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">טקסט כפתור הפעולה</label>
                <input
                  value={ctaLabel}
                  onChange={(e) => setCtaLabel(e.target.value)}
                  placeholder="למעבר לכלי"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">קישור יעד (פנימי או https)</label>
                <input
                  value={ctaHref}
                  onChange={(e) => setCtaHref(e.target.value)}
                  placeholder="/tools"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white text-left"
                  dir="ltr"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-amber-300 font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
                className="rounded accent-amber-500"
              />
              הצמד לראש הפיד ובאנר העדכונים (Pinned)
            </label>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-l from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-sm font-extrabold shadow-lg transition"
            >
              {editingId ? "שמור שינויים וסנכרן לענן" : "פרסם עכשיו וסנכרן לכל הדפים"}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-sm font-extrabold text-slate-200">תכנים חיים במאגר המותג ({hub.items.length})</h3>
              <span className="text-[11px] text-slate-400">כל שינוי מסונכרן אוטומטית לענן</span>
            </div>

            {hub.items.map((item) => (
              <div key={item.id} className={`p-4 rounded-2xl border transition ${item.status === "published" ? "bg-slate-900/75 border-slate-800" : "bg-slate-950/50 border-slate-800/50 opacity-70"}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.pinned && <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold">מוצמד</span>}
                      <span className="px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 text-[10px] font-bold">{item.badge}</span>
                      <span className="text-[11px] text-slate-400">{PLACEMENT_LABELS[item.placement]}</span>
                    </div>
                    <h4 className="text-sm font-extrabold text-white">{item.title}</h4>
                    <p className="text-xs text-slate-300 leading-relaxed">{item.summary}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleItemPin(item.id)}
                      title="הצמד / בטל הצמדה"
                      className={`p-2 rounded-lg border ${item.pinned ? "bg-amber-500/20 border-amber-500/40 text-amber-300" : "bg-slate-950 border-slate-800 text-slate-400"}`}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleItemStatus(item.id)}
                      title={item.status === "published" ? "הסתר מהאתר" : "הפעל באתר"}
                      className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 hover:text-white"
                    >
                      {item.status === "published" ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditItem(item)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-sky-300 font-bold"
                    >
                      ערוך
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteItem(item.id)}
                      className="p-2 rounded-lg bg-rose-950/40 border border-rose-900/50 text-rose-300 hover:bg-rose-900/50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === "connectors" && !operatorMode && (
        <div className="space-y-6">
          {importedBatch.length > 0 && (
            <div className="bg-emerald-950/40 border border-emerald-500/40 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold text-emerald-300">פריטים שנשלפו מה-API החיצוני — מוכנים לייבוא בלחיצה (ללא כפילויות)</h4>
                <button type="button" onClick={() => setImportedBatch([])} className="text-xs text-slate-400 hover:text-white">סגור רשימה</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {importedBatch.map((prev, i) => (
                  <div key={i} className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 flex flex-col justify-between gap-2">
                    <div>
                      <div className="text-xs font-extrabold text-white">{prev.title}</div>
                      <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">{prev.summary}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => importPreviewAsPublished(prev)}
                      className="self-start px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                    >
                      + ייבא ופרסם במרכז המדריכים
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {hub.connectors.map((conn) => (
              <div key={conn.id} className="bg-slate-900/75 border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-extrabold text-white">{conn.name}</h4>
                      {conn.isFreeTierIsrael && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">חינם + נתמך בישראל</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{conn.description}</p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={conn.enabled}
                      onChange={(e) => updateConnector(conn.id, { enabled: e.target.checked })}
                      className="rounded accent-emerald-500"
                    />
                    <span className={conn.enabled ? "text-emerald-300" : "text-slate-500"}>{conn.enabled ? "פעיל" : "כבוי"}</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">כתובת Endpoint (HTTPS)</label>
                    <input
                      value={conn.endpointUrl}
                      onChange={(e) => updateConnector(conn.id, { endpointUrl: e.target.value })}
                      dir="ltr"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 text-left"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">מפתח סודי (API Key)</label>
                    <input
                      type="password"
                      value={conn.apiKey}
                      onChange={(e) => updateConnector(conn.id, { apiKey: e.target.value })}
                      placeholder={conn.category === "rss" ? "לא נדרש (חינם)" : "הדבק מפתח כאן..."}
                      dir="ltr"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 text-left"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className={`text-[11px] ${conn.lastTestOk === false ? "text-rose-400" : "text-slate-400"}`}>
                    {conn.lastTestMessage || "מוכן להפעלה"}
                  </span>
                  <button
                    type="button"
                    disabled={testingId === conn.id}
                    onClick={() => handleTestConnector(conn)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-bold"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${testingId === conn.id ? "animate-spin" : ""}`} />
                    {testingId === conn.id ? "בודק חיבור..." : "בדיקת חיבור ושליפת תוכן"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddCustomConnector} className="bg-slate-900/75 border border-indigo-500/30 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-indigo-400" />
              <h4 className="text-sm font-extrabold text-white">מחולל חיבור API חיצוני מותאם אישית (ללא צורך בקוד)</h4>
            </div>
            <p className="text-xs text-slate-400">הוסף כל שירות חיצוני עתידי (פיד RSS, שרת AI, אוטומציית Make/Zapier או Webhook) בלחיצת כפתור</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input
                required
                value={newConnName}
                onChange={(e) => setNewConnName(e.target.value)}
                placeholder="שם השירות (למשל: חדשות סייבר)"
                className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
              <select
                value={newConnCat}
                onChange={(e) => setNewConnCat(e.target.value as ConnectorCategory)}
                className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="rss">פיד תוכן / RSS</option>
                <option value="ai">מנוע AI</option>
                <option value="telegram">טלגרם / התראות</option>
                <option value="newsletter">דיוור / ניוזלטר</option>
                <option value="custom">API / Webhook כללי</option>
              </select>
              <input
                required
                value={newConnUrl}
                onChange={(e) => setNewConnUrl(e.target.value)}
                placeholder="https://example.com"
                dir="ltr"
                className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white text-left"
              />
              <input
                value={newConnHeader}
                onChange={(e) => setNewConnHeader(e.target.value)}
                placeholder="Header (למשל Authorization)"
                dir="ltr"
                className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white text-left"
              />
              <input
                type="password"
                value={newConnKey}
                onChange={(e) => setNewConnKey(e.target.value)}
                placeholder="API Key (אופציונלי)"
                dir="ltr"
                className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white text-left"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold"
            >
              <Plus className="w-4 h-4" /> הוסף שירות API למרכז השליטה
            </button>
          </form>
        </div>
      )}

      {subTab === "community" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleAddPrivateNote} className="lg:col-span-4 bg-slate-900/75 border border-slate-800 rounded-2xl p-5 space-y-3 h-fit">
            <h4 className="text-sm font-extrabold text-amber-300 flex items-center gap-2">
              <Lock className="w-4 h-4" /> הערה / משימת צוות פרטית
            </h4>
            <p className="text-[11px] text-slate-400">גלוי אך ורק לך ולעורך התוכן בתוך דף הניהול — אינו מוצג לגולשים.</p>
            <input
              value={noteTopic}
              onChange={(e) => setNoteTopic(e.target.value)}
              placeholder="נושא (למשל: משימה לשבוע הקרוב)"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
            <textarea
              required
              rows={3}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="כתוב הנחיה, רעיון לכלי חדש או תיאום עבודה..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
            <button type="submit" className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold">
              שמור הערה פרטית לצוות
            </button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400" /> פניות קהילה ציבוריות והערות צוות ({hub.communityPosts.length})
            </h4>
            {hub.communityPosts.map((post) => (
              <div key={post.id} className="p-4 rounded-2xl bg-slate-900/75 border border-slate-800 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${post.visibility === "private" ? "bg-amber-500/20 text-amber-300" : "bg-sky-500/20 text-sky-300"}`}>
                      {post.visibility === "private" ? "פרטי לצוות" : "ציבורי באתר"}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${post.status === "approved" ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"}`}>
                      {post.status === "approved" ? "מאושר ומוצג" : "ממתין לאישור"}
                    </span>
                    <span className="text-xs font-bold text-white">{post.authorName}</span>
                    <span className="text-[11px] text-slate-400">• {post.topic}</span>
                  </div>
                  <button type="button" onClick={() => deletePost(post.id)} className="text-xs text-rose-400 hover:text-rose-300">
                    מחק
                  </button>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">{post.message}</p>
                {post.visibility === "public" && (
                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <input
                      value={replyDrafts[post.id] !== undefined ? replyDrafts[post.id] : (post.adminReply || "")}
                      onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))}
                      placeholder="הוסף תגובה רשמית מטעם המותג (אופציונלי)..."
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => approvePostWithReply(post.id)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                    >
                      <Send className="w-3.5 h-3.5" /> אשר ופרסם באתר
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}