"use client";
import React, { useState, useEffect } from "react";
import { Lock } from "lucide-react";

const DEFAULT_PIN = "3600"; // ניתן לשנות דרך משתנה סביבה NEXT_PUBLIC_ADMIN_PIN

export default function AdminPinGate({ children }: { children: React.ReactNode }) {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [err, setErr] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("tanami_admin_ok") === "1") setUnlocked(true);
  }, []);

  const expected = process.env.NEXT_PUBLIC_ADMIN_PIN || DEFAULT_PIN;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === expected) {
      sessionStorage.setItem("tanami_admin_ok", "1");
      setUnlocked(true);
      setErr(false);
    } else {
      setErr(true);
    }
  };

  if (unlocked) return <>{children}</>;

  return (
    <div dir="rtl" className="min-h-screen bg-[#070B14] text-white flex items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-5 shadow-2xl">
        <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6 text-sky-400" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold">גישת מנהל — Tanami360 OS</h1>
          <p className="text-xs text-slate-400 mt-1">הזן קוד גישה למשרד האחורי (ברירת מחדל: 3600)</p>
        </div>
        <input type="password" inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="קוד גישה" className="w-full text-center tracking-widest text-lg bg-slate-950 border border-slate-700 rounded-xl py-2.5 px-4 focus:outline-none focus:border-sky-500" />
        {err && <p className="text-xs text-red-400">קוד שגוי. נסה שוב.</p>}
        <button type="submit" className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-500 font-bold text-sm transition">כניסה למשרד האחורי</button>
      </form>
    </div>
  );
}