"use client";
import React, { useState, useEffect, useCallback } from "react";
import { Lock, Cloud, CheckCircle2, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function AdminPinGate({ children }: { children: React.ReactNode }) {
  const [unlocked, setUnlocked] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<"local" | "cloud-synced" | "syncing">("local");

  const hasCloud = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("placeholder") &&
    process.env.NEXT_PUBLIC_SUPABASE_URL !== "https://supabase.co"
  );

  const pullCloudData = useCallback(async () => {
    setSyncStatus("syncing");
    try {
      const res = await fetch("/api/admin/sync");
      if (res.ok) {
        const json = await res.json();
        if (json.payload) {
          if (json.payload.crmList) localStorage.setItem("tanami_admin_crm", JSON.stringify(json.payload.crmList));
          if (json.payload.quotes) localStorage.setItem("tanami_admin_quotes", JSON.stringify(json.payload.quotes));
          if (json.payload.logs) localStorage.setItem("tanami_admin_mkt_logs", JSON.stringify(json.payload.logs)); if (json.payload.opsChecks) localStorage.setItem("tanami_admin_ops_checks", JSON.stringify(json.payload.opsChecks)); if (json.payload.rightsDocs) localStorage.setItem("tanami_admin_rights_docs", JSON.stringify(json.payload.rightsDocs)); if (json.payload.ledger) localStorage.setItem("tanami_admin_ledger", JSON.stringify(json.payload.ledger)); if (json.payload.qualityAudit) localStorage.setItem("tanami_admin_quality_audit", JSON.stringify(json.payload.qualityAudit));
          if (json.payload.liveBrandHub) localStorage.setItem("tanami_live_brand_hub", JSON.stringify(json.payload.liveBrandHub));
        }
        if (Array.isArray(json.inboundLeads)) {
          localStorage.setItem("tanami_admin_inbound_leads", JSON.stringify(json.inboundLeads));
        }
        window.dispatchEvent(new Event("tanami:cloud-pulled"));
        setSyncStatus("cloud-synced");
      }
    } catch { setSyncStatus("local"); }
  }, []);

  const pushCloudData = useCallback(async () => {
    if (!hasCloud) return;
    setSyncStatus("syncing");
    try {
      const payload = {
        crmList: JSON.parse(localStorage.getItem("tanami_admin_crm") || "[]"),
        quotes: JSON.parse(localStorage.getItem("tanami_admin_quotes") || "[]"),
        logs: JSON.parse(localStorage.getItem("tanami_admin_mkt_logs") || "[]"), opsChecks: JSON.parse(localStorage.getItem("tanami_admin_ops_checks") || "{}"), rightsDocs: JSON.parse(localStorage.getItem("tanami_admin_rights_docs") || "{}"), ledger: JSON.parse(localStorage.getItem("tanami_admin_ledger") || "[]"), qualityAudit: JSON.parse(localStorage.getItem("tanami_admin_quality_audit") || "{}"),
        liveBrandHub: JSON.parse(localStorage.getItem("tanami_live_brand_hub") || "null"),
      };
      const res = await fetch("/api/admin/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload }),
      });
      if (res.ok) setSyncStatus("cloud-synced");
    } catch { setSyncStatus("local"); }
  }, [hasCloud]);

  useEffect(() => {
    if (hasCloud) {
      createClient().auth.getUser().then(({ data }) => {
        if (data.user) { setUnlocked(true); pullCloudData(); }
      });
    } else if (sessionStorage.getItem("tanami_admin_ok") === "1") {
      setUnlocked(true);
    }
  }, [hasCloud, pullCloudData]);

  useEffect(() => {
    const onAutoPush = () => { pushCloudData(); };
    window.addEventListener("tanami:cloud-push", onAutoPush);
    return () => window.removeEventListener("tanami:cloud-push", onAutoPush);
  }, [pushCloudData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (hasCloud) {
      const { error } = await createClient().auth.signInWithPassword({ email, password });
      if (error) return setErr("פרטי ההתחברות שגויים או שאין הרשאת מנהל.");
      setUnlocked(true);
      await pullCloudData();
    } else if (password === (process.env.NEXT_PUBLIC_ADMIN_PIN || "3600")) {
      sessionStorage.setItem("tanami_admin_ok", "1");
      setUnlocked(true);
    } else { setErr("קוד גישה מקומי שגוי."); }
  };

  const handleLogout = async () => {
    if (hasCloud) await createClient().auth.signOut();
    sessionStorage.removeItem("tanami_admin_ok");
    setUnlocked(false);
  };

  if (unlocked) {
    return (
      <div>
        <div dir="rtl" className="bg-slate-950 border-b border-slate-800 px-4 py-2 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cloud className={`w-4 h-4 ${hasCloud ? "text-emerald-400" : "text-amber-400"}`} />
            <span className="text-slate-300">{hasCloud ? (syncStatus === "syncing" ? "מסנכרן אוטומטית מול Supabase..." : "מחובר ומסונכרן לענן Supabase (Auto-Sync פעיל)") : "מצב מקומי"}</span>
          </div>
          <div className="flex items-center gap-3">
            {hasCloud && <button onClick={pushCloudData} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-600/30"><CheckCircle2 className="w-3.5 h-3.5" /> סנכרן עכשיו</button>}
            <button onClick={handleLogout} className="inline-flex items-center gap-1 text-slate-400 hover:text-red-400"><LogOut className="w-3.5 h-3.5" /> יציאה</button>
          </div>
        </div>
        {children}
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#070B14] text-white flex items-center justify-center p-4">
      <form onSubmit={handleLogin} className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-4 shadow-2xl">
        <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center mx-auto"><Lock className="w-6 h-6 text-sky-400" /></div>
        <div><h1 className="text-xl font-extrabold">משרד אחורי מאובטח — Tanami360</h1><p className="text-xs text-slate-400 mt-1">{hasCloud ? "התחבר עם חשבון המנהל שלך ב-Supabase" : "מצב מקומי פעיל • הזן קוד גישה (3600)"}</p></div>
        {hasCloud && <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="אימייל מנהל" className="w-full bg-slate-950 border border-slate-700 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:border-sky-500" />}
        <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder={hasCloud ? "סיסמת מנהל" : "קוד גישה"} className="w-full bg-slate-950 border border-slate-700 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:border-sky-500" />
        {err && <p className="text-xs text-red-400">{err}</p>}
        <button type="submit" className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-500 font-bold text-sm transition">התחברות מאובטחת</button>
      </form>
    </div>
  );
}