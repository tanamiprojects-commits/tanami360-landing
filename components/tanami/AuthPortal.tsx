"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, ArrowRight, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Web3IdentityCard } from "@/components/tanami/Web3IdentityCard";

export function AuthPortal({ defaultMode = "login" }: { defaultMode?: "login" | "signup" }) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">(defaultMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const supabase = createClient();
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push(email.toLowerCase().includes("admin") ? "/admin" : "/dashboard");
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMsg("נשלח אליך מייל אימות (או שתוכל להתחבר כעת).");
      }
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : "שגיאה באימות הנתונים.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-br from-emerald-950/40 via-[#070B14] to-sky-950/40 text-white flex items-center justify-center p-4">
      <div className="w-full max-w-2xl space-y-6">
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="flex items-center justify-between">
            <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-sky-400 hover:text-sky-300 font-semibold">
              <ArrowRight className="w-4 h-4" /> חזרה לבית Tanami360
            </Link>
            <span className="inline-flex items-center gap-1 text-xs text-emerald-400"><ShieldCheck className="w-4 h-4" /> מאובטח</span>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-sky-500/15 text-sky-300 mb-2">
              <Sparkles className="w-3.5 h-3.5" /> Tanami360 Identity
            </div>
            <h1 className="text-2xl font-extrabold">{mode === "login" ? "כניסה לאזור האישי ולניהול" : "פתיחת חשבון חדש במותג"}</h1>
          </div>

           <Web3IdentityCard onVerified={() => router.push("/dashboard")} />

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-slate-800" />
            <span className="flex-shrink mx-4 text-xs text-slate-400 font-bold">או באמצעות אימייל וסיסמה</span>
            <div className="flex-grow border-t border-slate-800" />
          </div>

          <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
            <button type="button" onClick={() => setMode("login")} className={`py-2 rounded-lg text-xs font-bold ${mode === "login" ? "bg-sky-600 text-white" : "text-slate-400"}`}>התחברות</button>
            <button type="button" onClick={() => setMode("signup")} className={`py-2 rounded-lg text-xs font-bold ${mode === "signup" ? "bg-emerald-600 text-white" : "text-slate-400"}`}>הרשמה</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="כתובת אימייל" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-sky-500" />
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="סיסמה" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-sky-500" />
            {msg && <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 p-3 rounded-xl">{msg}</p>}
            <button type="submit" disabled={loading} className="w-full py-3.5 rounded-xl bg-gradient-to-l from-sky-500 to-emerald-500 text-slate-950 font-extrabold text-sm">
              {loading ? "מעבד..." : mode === "login" ? "המשך למערכת ←" : "צור חשבון ←"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}