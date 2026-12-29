"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, ArrowUpLeft, MessageSquarePlus, ThumbsUp, CheckCircle2, Send, Newspaper } from "lucide-react";
import {
  LiveBrandHubState,
  ContentPlacement,
  DEFAULT_LIVE_BRAND_HUB,
  normalizeLiveBrandHub,
  getItemsForPlacement,
} from "@/lib/tanami/live-brand-hub";

let cachedHubPromise: Promise<LiveBrandHubState> | null = null;

function fetchLiveHubOnce(): Promise<LiveBrandHubState> {
  if (!cachedHubPromise) {
    cachedHubPromise = fetch("/api/reviews", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => (data?.liveBrandHub ? normalizeLiveBrandHub(data.liveBrandHub) : DEFAULT_LIVE_BRAND_HUB))
      .catch(() => DEFAULT_LIVE_BRAND_HUB);
  }
  return cachedHubPromise;
}

export function LivePulseTicker() {
  const [hub, setHub] = useState<LiveBrandHubState | null>(null);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    fetchLiveHubOnce().then(setHub);
  }, []);

  const items = hub && hub.tickerEnabled ? getItemsForPlacement(hub.items, "global-ticker") : [];

  useEffect(() => {
    if (items.length <= 1) return;
    const t = setInterval(() => setIdx((prev) => (prev + 1) % items.length), 6500);
    return () => clearInterval(t);
  }, [items.length]);

  if (!hub || !hub.tickerEnabled || items.length === 0) return null;
  const active = items[idx % items.length];

  return (
    <div dir="rtl" className="bg-gradient-to-l from-sky-950/90 via-slate-900/95 to-indigo-950/90 border-b border-sky-500/20 px-4 py-2">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-300 font-extrabold text-[10px] shrink-0">
            <Sparkles className="w-3 h-3" /> {active.badge}
          </span>
          <span className="text-slate-100 font-semibold truncate">{active.title}</span>
        </div>
        {active.ctaHref && (
          <Link
            href={active.ctaHref}
            className="inline-flex items-center gap-1 text-sky-300 hover:text-white font-bold shrink-0 transition"
          >
            <span>{active.ctaLabel || "לפרטים"}</span>
            <ArrowUpLeft className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}

export function LiveBrandFeedAndCommunity({ placement = "home-feed" }: { placement?: ContentPlacement }) {
  const [hub, setHub] = useState<LiveBrandHubState | null>(null);
  const [authorName, setAuthorName] = useState("");
  const [topic, setTopic] = useState("הצעה לכלי חדש");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [votedIds, setVotedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetchLiveHubOnce().then(setHub);
  }, []);

  if (!hub) return null;

  const feedItems = getItemsForPlacement(hub.items, placement).slice(0, 4);
  const approvedPosts = hub.communityPosts.filter((p) => p.visibility === "public" && p.status === "approved").slice(0, 4);

  if (feedItems.length === 0 && !hub.communityWidgetEnabled) return null;

  const handleVote = async (postId: string) => {
    if (votedIds[postId]) return;
    setVotedIds((prev) => ({ ...prev, [postId]: true }));
    setHub((prev) =>
      prev
        ? {
            ...prev,
            communityPosts: prev.communityPosts.map((p) => (p.id === postId ? { ...p, votes: (p.votes || 0) + 1 } : p)),
          }
        : prev
    );
    await fetch("/api/brand-hub/community", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "vote", postId }),
    }).catch(() => {});
  };

  const handleSubmitPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !message.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/brand-hub/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ authorName, topic, message }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setFeedback(data.message || "ההצעה נשלחה בהצלחה ותפורסם לאחר אישור!");
        setAuthorName("");
        setMessage("");
      } else {
        setFeedback(data.error || "לא ניתן לשלוח כרגע, נסה שוב.");
      }
    } catch {
      setFeedback("שגיאת תקשורת, נסה שוב בעוד רגע.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section dir="rtl" className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {feedItems.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Newspaper className="w-5 h-5 text-sky-400" />
              <h2 className="text-lg sm:text-xl font-extrabold text-white">עדכונים חיים, מדריכים וטיפים מהסטודיו</h2>
            </div>
            <Link href="/guides" className="text-xs font-bold text-sky-300 hover:text-white inline-flex items-center gap-1">
              לכל המדריכים והכתבות <ArrowUpLeft className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {feedItems.map((item) => (
              <article
                key={item.id}
                className="bg-slate-900/70 border border-slate-800/90 hover:border-sky-500/40 rounded-2xl p-5 flex flex-col justify-between gap-3 transition"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 font-bold">{item.badge}</span>
                    {item.sourceName && <span className="text-slate-400">{item.sourceName}</span>}
                  </div>
                  <h3 className="text-base font-extrabold text-white leading-snug">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{item.summary}</p>
                </div>
                {item.ctaHref && (
                  <div className="pt-1">
                    <Link
                      href={item.ctaHref}
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-300 hover:text-emerald-200"
                    >
                      <span>{item.ctaLabel || "למעבר לכלי"}</span>
                      <ArrowUpLeft className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      )}

      {hub.communityWidgetEnabled && (
        <div className="bg-slate-900/65 border border-slate-800 rounded-2xl p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleSubmitPost} className="lg:col-span-5 space-y-3">
            <div className="flex items-center gap-2">
              <MessageSquarePlus className="w-5 h-5 text-emerald-400" />
              <h3 className="text-base font-extrabold text-white">מרחב הקהילה — הציעו כלי או שאלו את הצוות</h3>
            </div>
            <p className="text-xs text-slate-400">
              חסר לכם כלי חכם בדפדפן? יש לכם שאלה מקצועית? כתבו לנו כאן וההצעה תופיע מיד לאחר אישור המערכת.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="השם שלך"
                className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="הצעה לכלי חדש">הצעה לכלי חדש</option>
                <option value="שאלה לצוות הסטודיו">שאלה לצוות הסטודיו</option>
                <option value="משוב ושיפור חוויה">משוב ושיפור חוויה</option>
              </select>
            </div>
            <textarea
              required
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="תארו בקצרה איזה כלי או מדריך תרצו שנבנה עבורכם..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-extrabold transition"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? "שולח..." : "שלח הצעה לקהילה"}</span>
            </button>
            {feedback && (
              <p className="text-xs text-emerald-300 font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{feedback}</span>
              </p>
            )}
          </form>

          <div className="lg:col-span-7 space-y-3">
            <h4 className="text-sm font-extrabold text-slate-200">הצעות נבחרות ותגובות הצוות</h4>
            {approvedPosts.length === 0 ? (
              <p className="text-xs text-slate-400">היו הראשונים להציע כלי חדש או לשאול שאלה!</p>
            ) : (
              <div className="space-y-2.5">
                {approvedPosts.map((post) => (
                  <div key={post.id} className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-white">{post.authorName}</span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-bold">{post.topic}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleVote(post.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${votedIds[post.id] ? "bg-sky-500/20 border-sky-400/40 text-sky-300" : "bg-slate-900 border-slate-800 text-slate-300 hover:border-sky-500/40"}`}
                      >
                        <ThumbsUp className="w-3 h-3" /> {post.votes || 1}
                      </button>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed">{post.message}</p>
                    {post.adminReply && (
                      <div className="text-[11px] text-emerald-300 bg-emerald-950/40 border border-emerald-500/25 rounded-lg px-3 py-1.5">
                        <span className="font-extrabold">תגובת צוות Tanami360: </span>
                        {post.adminReply}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}