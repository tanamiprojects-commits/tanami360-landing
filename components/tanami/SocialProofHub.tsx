"use client";
import React, { useEffect, useState } from "react";
import { ShieldCheck, Star, Send, CheckCircle2, Sparkles, Award } from "lucide-react";

export interface VerifiedReview {
  id: string;
  authorName: string;
  roleOrCompany: string;
  toolUsed: string;
  content: string;
  rating: number;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

const BUILTIN_CASE_STUDIES = [
  {
    title: "עיבוד מסמכי PDF וטפסים רשמיים באפס העלאה לשרת",
    metric: "100% פרטיות מקומית (Client-Side)",
    desc: "העברת תהליכי איחוד PDF, מילוי טפסים בעברית (RTL) וחתימה דיגיטלית להרצה מלאה בזיכרון הדפדפן — חיסכון של 100% בעלויות אחסון קבצים רגישים ואפס חשיפה לדליפות.",
    tag: "ארכיטקטורת SmartForm & PDF",
  },
  {
    title: "מערכת BackOffice OS מאוחדת לעסקים בישראל",
    metric: "חיסכון של ~8 שעות ניהול בשבוע",
    desc: "איחוד ניהול לידים (CRM), הפקת הצעות מחיר, מעקב הכנסות והוצאות 2026 ומרכז זכויות ורשויות תחת מערכת שליטה אחת מאובטחת ב-Supabase RLS.",
    tag: "אוטומציה ומשרד אחורי",
  },
  {
    title: "כיווץ מדיה ותמונות WebP בזמן אמת בדפדפן",
    metric: "עד 80% חיסכון בנפח קבצים",
    desc: "עיבוד אצווה (Batch Processing) של עשרות תמונות וסרטונים באמצעות FFmpeg WASM ללא מגבלות שרת וללא סימני מים.",
    tag: "ביצועים ו-WASM",
  },
];

export default function SocialProofHub({ compact = false }: { compact?: boolean }) {
  const [reviews, setReviews] = useState<VerifiedReview[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [roleOrCompany, setRoleOrCompany] = useState("");
  const [toolUsed, setToolUsed] = useState("SmartForm AI — מילוי טפסים ו-PDF");
  const [content, setContent] = useState("");
  const [rating, setRating] = useState(5);
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/reviews")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.reviews)) setReviews(data.reviews);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedbackMsg(null);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName,
          roleOrCompany,
          toolUsed,
          content,
          rating,
          website_url: honeypot,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setFeedbackMsg({ type: "ok", text: "תודה! חוות הדעת נקלטה ותפורסם מיד לאחר אימות מנהל המערכת." });
        setAuthorName("");
        setRoleOrCompany("");
        setContent("");
      } else {
        setFeedbackMsg({ type: "err", text: data.error || "אירעה שגיאה בשליחת המשוב." });
      }
    } catch {
      setFeedbackMsg({ type: "err", text: "שגיאת תקשורת. נסה שוב בעוד רגע." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="social-proof" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 mb-2">
            <ShieldCheck className="w-3.5 h-3.5" /> תוצאות מוכחות וביקורות מאומתות
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">מקרי בוחן הנדסיים וחוות דעת משתמשים</h2>
          <p className="text-sm text-slate-400 mt-1">
            ביצועים מדידים מהמערכות הפעילות שלנו + חוות דעת אמיתיות העוברות אימות ומודרציה למניעת ספאם.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setFormOpen(!formOpen)}
          className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs sm:text-sm font-bold transition shrink-0"
        >
          {formOpen ? "סגירת טופס המשוב" : "+ הוספת חוות דעת מאומתת"}
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit} className="rounded-2xl bg-slate-900/90 border border-sky-500/35 p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sky-400" /> שיתוף חוויית שימוש ב-Tanami360 Studio
            </h3>
            <span className="text-[11px] text-slate-400">מוגן מפני ספאם • מפורסם לאחר אישור</span>
          </div>

          {/* Honeypot hidden field */}
          <input
            type="text"
            name="website_url"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            className="hidden"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-slate-300 mb-1">שם מלא *</label>
              <input
                type="text"
                required
                maxLength={60}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="לדוגמה: רועי כהן"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:border-sky-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">תפקיד / שם העסק</label>
              <input
                type="text"
                maxLength={80}
                value={roleOrCompany}
                onChange={(e) => setRoleOrCompany(e.target.value)}
                placeholder="לדוגמה: עצמאי / מנכ״ל סטארטאפ"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:border-sky-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">הכלי או השירות שבו השתמשת</label>
              <select
                value={toolUsed}
                onChange={(e) => setToolUsed(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:border-sky-500 outline-none"
              >
                <option value="SmartForm AI — מילוי טפסים ו-PDF">SmartForm AI — מילוי טפסים ו-PDF</option>
                <option value="סטודיו PDF, תמונות ווידאו מקומי">סטודיו PDF, תמונות ווידאו מקומי</option>
                <option value="ProofCraft OS — הנדסת הקשר וכספת">ProofCraft OS — הנדסת הקשר וכספת</option>
                <option value="בניית משרד אחורי / מערכת מותאמת">בניית משרד אחורי / מערכת מותאמת</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-300">דירוג:</span>
            {[1, 2, 3, 4, 5].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setRating(num)}
                className="p-1"
                aria-label={`דירוג ${num} כוכבים`}
              >
                <Star className={`w-5 h-5 ${num <= rating ? "fill-amber-400 text-amber-400" : "text-slate-600"}`} />
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1">פירוט החוויה והתועלת שקיבלת *</label>
            <textarea
              required
              rows={3}
              maxLength={500}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="ספר בקצרה איך הכלי או המערכת עזרו לך לחסוך זמן או לשמור על פרטיות המסמכים..."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:border-sky-500 outline-none"
            />
          </div>

          {feedbackMsg && (
            <div className={`text-xs font-semibold px-4 py-2.5 rounded-xl ${feedbackMsg.type === "ok" ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30" : "bg-rose-500/15 text-rose-300 border border-rose-500/30"}`}>
              {feedbackMsg.text}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold transition disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? "שולח לאימות..." : "שליחת חוות דעת מאומתת"}</span>
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {BUILTIN_CASE_STUDIES.map((cs, i) => (
          <div key={i} className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-400">
                <Award className="w-3.5 h-3.5" /> {cs.tag}
              </span>
              <h3 className="text-base font-bold text-white">{cs.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{cs.desc}</p>
            </div>
            <div className="pt-2 border-t border-slate-800/80 text-xs font-extrabold text-emerald-400">
              {cs.metric}
            </div>
          </div>
        ))}
      </div>

      {reviews.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {reviews.map((rev) => (
            <div key={rev.id} className="rounded-2xl bg-slate-900/85 border border-emerald-500/25 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" /> משוב מאומת
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">&ldquo;{rev.content}&rdquo;</p>
              <div className="pt-2 border-t border-slate-800/80 text-xs">
                <div className="font-bold text-white">{rev.authorName}</div>
                <div className="text-slate-400">{rev.roleOrCompany} · {rev.toolUsed}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}