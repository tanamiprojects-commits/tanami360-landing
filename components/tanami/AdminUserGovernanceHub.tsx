"use client";
import React, { useEffect, useState } from "react";
import { ShieldCheck, Key, UserCheck, UserX, Copy, Check, Cloud, Search, Save, AlertTriangle } from "lucide-react";

interface ManagedUser {
  id: string;
  email: string;
  fullName: string; role?: string;
  planTier: "free" | "pro";
  status: "pending" | "approved" | "suspended";
  workspaceToken: string;
  cfPolicyEnabled: boolean;
  auditNotes: string;
  updatedAt: string;
}

interface CloudflareConfig {
  accountId: string;
  zoneId: string;
  apiTokenMasked: string;
  accessDomain: string;
}

export default function AdminUserGovernanceHub() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [cf, setCf] = useState<CloudflareConfig>({ accountId: "", zoneId: "", apiTokenMasked: "", accessDomain: "" });
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const [emailInput, setEmailInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [planInput, setPlanInput] = useState<"free" | "pro">("pro");
  const [cfEnabled, setCfEnabled] = useState(true);
  const [auditNotes, setAuditNotes] = useState("");

  useEffect(() => {
    fetch("/api/admin/users")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.managedUsers)) setUsers(d.managedUsers);
        if (d?.cloudflareConfig) setCf((prev) => ({ ...prev, ...d.cloudflareConfig }));
      })
      .catch(() => {});
  }, []);

  const showNotice = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 4000);
  };

  const handleSaveCloudflare = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save_cloudflare", cloudflareConfig: cf }),
      });
      if (res.ok) showNotice("הגדרות Cloudflare Zero Trust & API Token נשמרו בכספת המנהל!");
    } finally {
      setLoading(false);
    }
  };

  const handleApproveAndIssueToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "upsert_user",
          userRecord: {
            email: emailInput.trim(),
            fullName: nameInput.trim(),
            planTier: planInput,
            status: "approved",
            generateToken: planInput === "pro",
            cfPolicyEnabled: cfEnabled,
            auditNotes: auditNotes.trim(),
          },
        }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.managedUsers)) {
        setUsers(data.managedUsers);
        setEmailInput("");
        setNameInput("");
        setAuditNotes("");
        showNotice("המשתמש אושר והונפק עבורו טוקן גישה מאובטח!");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerateToken = async (u: ManagedUser) => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "upsert_user",
          userRecord: { ...u, planTier: "pro", status: "approved", generateToken: true },
        }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.managedUsers)) {
        setUsers(data.managedUsers);
        showNotice(`הונפק טוקן חדש עבור ${u.email}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async (email: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "revoke_user", email }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.managedUsers)) {
        setUsers(data.managedUsers);
        showNotice(`גישת Pro וטוקן בוטלו עבור ${email} (המשתמש עדיין רשאי לייצא או למחוק את נתוניו).`);
      }
    } finally {
      setLoading(false);
    }
  };

  const copyToken = (email: string, tok: string) => {
    navigator.clipboard.writeText(tok);
    setCopiedEmail(email);
    setTimeout(() => setCopiedEmail(null), 2500);
  };

  const filtered = users.filter((u) => {
    const q = search.trim().toLowerCase();
    return !q || u.email.toLowerCase().includes(q) || u.fullName.toLowerCase().includes(q);
  });

  return (
    <div dir="rtl" className="space-y-8 text-slate-100">
      <div className="rounded-3xl bg-slate-900/85 border border-sky-500/30 p-6 space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
          <ShieldCheck className="w-3.5 h-3.5" /> בקרת משתמשים, הרשאות Pro וניהול טוקנים (Cloudflare & Workspace OS)
        </span>
        <h2 className="text-xl sm:text-2xl font-extrabold text-white">אישור משתמשים, הנפקת טוקן גישה וריבונות נתונים</h2>
        <p className="text-xs sm:text-sm text-slate-300">
          גולשים רגילים נהנים משימוש חינמי בדפדפן. משתמשים המבקשים משרד אחורי מלא מסונכרן לענן נבדקים ומאושרים כאן עם טוקן אישי — ושומרים תמיד על הזכות לייצא או למחוק את נתוניהם גם לאחר סיום שימוש.
        </p>
      </div>

      {toast && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs sm:text-sm font-bold">
          {toast}
        </div>
      )}

      {/* חיבור Cloudflare Zero Trust / API Token */}
      <form onSubmit={handleSaveCloudflare} className="rounded-3xl bg-slate-900/75 border border-amber-500/30 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-amber-300 flex items-center gap-2">
            <Cloud className="w-5 h-5" /> הגדרות Cloudflare Zero Trust / API Token (שמירה פרטית למנהל)
          </h3>
          <a href="https://cloudflare.com" target="_blank" rel="noopener noreferrer" className="text-xs text-sky-400 hover:underline font-bold">
            הפקת API Token ב-Cloudflare ↗
          </a>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input type="text" dir="ltr" value={cf.accountId} onChange={(e) => setCf({ ...cf, accountId: e.target.value })} placeholder="Cloudflare Account ID" className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono" />
          <input type="text" dir="ltr" value={cf.zoneId} onChange={(e) => setCf({ ...cf, zoneId: e.target.value })} placeholder="Zone ID (tanami360.com)" className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono" />
          <input type="password" dir="ltr" value={cf.apiTokenMasked} onChange={(e) => setCf({ ...cf, apiTokenMasked: e.target.value })} placeholder="Cloudflare Tunnel / Access Policy ID (הסוד שמור ב-ENV)" className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono" />
          <input type="text" dir="ltr" value={cf.accessDomain} onChange={(e) => setCf({ ...cf, accessDomain: e.target.value })} placeholder="https://cloudflareaccess.com" className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono" />
        </div>
        <button type="submit" disabled={loading} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs">
          <Save className="w-4 h-4" /> שמירת חיבור Cloudflare בכספת המנהל
        </button>
      </form>

      {/* בדיקה, אישור משתמש והנפקת טוקן */}
      <form onSubmit={handleApproveAndIssueToken} className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 space-y-4">
        <h3 className="text-base font-extrabold text-white flex items-center gap-2">
          <Key className="w-4 h-4 text-emerald-400" /> בדיקת משתמש, אישור הרשאה והנפקת טוקן גישה אישי
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input type="email" dir="ltr" required value={emailInput} onChange={(e) => setEmailInput(e.target.value)} placeholder="user@example.com *" className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white" />
          <input type="text" value={nameInput} onChange={(e) => setNameInput(e.target.value)} placeholder="שם מלא / שם עסק" className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white" />
          <select value={planInput} onChange={(e) => setPlanInput(e.target.value as "free" | "pro")} className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white">
            <option value="pro">אישור Pro Workspace OS + טוקן</option>
            <option value="free">מסלול חינמי בסיסי (ללא טוקן)</option>
          </select>
          <input type="text" value={auditNotes} onChange={(e) => setAuditNotes(e.target.value)} placeholder="הערת בדיקה / אימות אדמין" className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <label className="inline-flex items-center gap-2 text-xs text-slate-300">
            <input type="checkbox" checked={cfEnabled} onChange={(e) => setCfEnabled(e.target.checked)} className="accent-sky-500" />
            <span>שיוך למדיניות אבטחת Cloudflare Access / Edge Token</span>
          </label>
          <button type="submit" disabled={loading} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold transition">
            <UserCheck className="w-4 h-4" />
            <span>{loading ? "מעבד..." : "אשר משתמש והנפק טוקן מאובטח"}</span>
          </button>
        </div>
      </form>

      {/* רשימת משתמשים מנוהלים */}
      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-extrabold text-white">משתמשים מאומתים וטוקנים פעילים ({users.length})</h3>
          <div className="relative w-64">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="חיפוש לפי מייל או שם..." className="w-full pr-9 pl-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white" />
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="text-xs text-slate-400 py-6 text-center">טרם אושרו משתמשים ברשימה. הזן אימייל בטופס למעלה כדי להנפיק טוקן גישה ראשון.</p>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto pl-1">
            {filtered.map((u) => (
              <div key={u.email} className="rounded-2xl bg-slate-950 border border-slate-800 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-extrabold text-white">{u.fullName}</span>{u.role === "founder" && <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-gradient-to-l from-amber-500/25 to-yellow-500/20 text-amber-300 border border-amber-400/40">מייסד ומפתח ראשי · Owner</span>}
                    <span className="text-xs text-slate-400 font-mono" dir="ltr">({u.email})</span>
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${u.planTier === "pro" && u.status === "approved" ? "bg-emerald-500/20 text-emerald-300" : "bg-slate-800 text-slate-300"}`}>
                      {u.planTier === "pro" && u.status === "approved" ? "Pro Workspace פעיל" : u.status === "suspended" ? "מושעה (זכאי לייצוא/מחיקה)" : "חינמי"}
                    </span>
                    {u.cfPolicyEnabled && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300">Cloudflare Protected</span>
                    )}
                  </div>
                  {u.auditNotes && <p className="text-xs text-slate-400">הערת בדיקה: {u.auditNotes}</p>}
                  {u.workspaceToken && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <code className="text-xs bg-slate-900 border border-slate-700 px-2.5 py-1 rounded-lg text-sky-300 font-mono" dir="ltr">{u.workspaceToken}</code>
                      <button type="button" onClick={() => copyToken(u.email, u.workspaceToken)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 text-xs text-slate-200 hover:bg-slate-700">
                        {copiedEmail === u.email ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedEmail === u.email ? "הועתק" : "העתק טוקן"}</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button type="button" onClick={() => handleRegenerateToken(u)} className="px-3.5 py-2 rounded-xl bg-sky-600/20 border border-sky-500/40 text-sky-300 hover:bg-sky-600 hover:text-white text-xs font-bold transition">
                    חדש טוקן
                  </button>
                  {u.role !== "founder" && (<button type="button" onClick={() => handleRevoke(u.email)} className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-300 hover:bg-rose-600 hover:text-white text-xs font-bold transition">
                    <UserX className="w-3.5 h-3.5" /> השעה גישה
                  </button>)}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-start gap-2 text-xs text-slate-400 bg-slate-900/80 border border-slate-800 rounded-xl p-3.5">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>מדיניות הגנת הפרטיות (תיקון 13 / GDPR): גם במקרה של השעיית גישת Pro או הפסקת מנוי, המשתמש ממשיך להיות זכאי לגשת לאזור האישי כדי לייצא את כל נתוניו לקובץ גיבוי או למחוק אותם לצמיתות מהשרת.</span>
        </div>
      </div>
    </div>
  );
}