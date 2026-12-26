"use client";
import React, { useState } from "react";
import { Cpu, Layers, ShieldCheck, Send, CheckCircle2, Sparkles, Compass } from "lucide-react";

export function BrandAuthoritySection() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [goal, setGoal] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim()) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, contact, message: goal, source: "Tanami360 Brand Home" }),
      });
      if (!res.ok) throw new Error("Failed");
      setStatus("sent");
      setName(""); setContact(""); setGoal("");
    } catch {
      setStatus("error");
    }
  };

  return (
    <section id="studio-services" dir="rtl" className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-6 space-y-12">
      {/* Authority & Expertise Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950/50 border border-slate-800 p-6 sm:p-10 shadow-2xl">
        <div className="max-w-3xl mb-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Tanami360 · ייעוץ, אפיון ופיתוח מערכות AI ופלטפורמות חכמות
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight mb-3">
            הכלים החינמיים שלמעלה הם רק ההוכחה למה שאנחנו בונים עבור העסק שלך
          </h2>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            מתוך ניסיון מעשי בבניית פלטפורמות SaaS, מנועי עיבוד מסמכים ומדיה, סוכני AI ומשרדים אחוריים מותאמים אישית — אנחנו מלווים יזמים, עצמאים ועסקים משלב הרעיון והאפיון המדויק ועד מוצר חי, מאובטח ורווחי באוויר.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-2">
            <Compass className="w-6 h-6 text-sky-400" />
            <h3 className="font-bold text-white text-base">ייעוץ ואפיון טכנולוגי מדויק</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              בחירת הארכיטקטורה הנכונה, חיסכון בעלויות שרתים מיותרות, ותכנון חוויית משתמש מרווחת וברורה (מובייל + דסקטופ).
            </p>
          </div>
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-2">
            <Cpu className="w-6 h-6 text-emerald-400" />
            <h3 className="font-bold text-white text-base">פיתוח פלטפורמות וכלים חכמים</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              בניית מערכות AI, אוטומציות עסקיות, מחוללי מסמכים ו-PDF בעברית תקינה (RTL) ואתרי מוצר מהירים במיוחד.
            </p>
          </div>
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-2">
            <Layers className="w-6 h-6 text-amber-400" />
            <h3 className="font-bold text-white text-base">הקמת משרד אחורי ומרכז שליטה</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              סדר וארגון מקצה לקצה: ניהול לקוחות (CRM), הצעות מחיר, שיווק אורגני וגיבויים במקום אחד מאובטח.
            </p>
          </div>
        </div>

        {/* Direct Consultation & Project Brief Form */}
        <div className="bg-slate-950/90 border border-sky-500/25 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="lg:max-w-md space-y-2">
              <h3 className="text-xl font-extrabold text-white">רוצה להתייעץ או להפוך רעיון למערכת חיה?</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                השאר פרטים קצרים ונחזור אליך לשיחת מיקוד ואפיון מקצועית — ללא התחייבות.
              </p>
              <div className="inline-flex items-center gap-1.5 text-xs text-emerald-400 pt-1">
                <ShieldCheck className="w-4 h-4" />
                <span>הפנייה נשמרת בדיסקרטיות מלאה</span>
              </div>
            </div>

            {status === "sent" ? (
              <div className="flex-1 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-6 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <p className="font-bold text-white">הפנייה התקבלה בהצלחה!</p>
                <p className="text-xs text-slate-300">נחזור אליך בהקדם להמשך אפיון וייעוץ.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="שם מלא / שם העסק" className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-sky-500" />
                <input required value={contact} onChange={(e) => setContact(e.target.value)} placeholder="טלפון או אימייל לחזרה" className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-sky-500" />
                <input value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="מה תרצה לבנות או לייעל? (אתר, מערכת AI, משרד אחורי...)" className="sm:col-span-2 bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-sky-500" />
                <button type="submit" disabled={status === "sending"} className="sm:col-span-2 py-3.5 px-6 rounded-xl bg-gradient-to-l from-sky-500 to-indigo-600 hover:opacity-95 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition">
                  <Send className="w-4 h-4" />
                  <span>{status === "sending" ? "שולח פנייה..." : "שלח לתיאום ייעוץ ואפיון מקצועי"}</span>
                </button>
                {status === "error" && <p className="sm:col-span-2 text-xs text-red-400">אירעה שגיאה בשליחה, נסה שוב או פנה דרך עמוד התמיכה.</p>}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}