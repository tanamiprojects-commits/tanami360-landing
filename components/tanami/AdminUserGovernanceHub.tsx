"use client";
import React, { useEffect, useState } from "react";
import {
  ShieldCheck,
  Key,
  UserCheck,
  UserX,
  Copy,
  Check,
  Cloud,
  Search,
  Save,
  AlertTriangle,
  Clock,
  Layers,
  Send,
} from "lucide-react";
import { TANAMI_ENTITLEMENT_MODULES, ALL_MODULE_IDS } from "@/lib/tanami/modules-registry";

interface ManagedUser {
  id: string;
  email: string;
  fullName: string;
  role?: string;
  planTier: "free" | "pro";
  status: "pending" | "approved" | "suspended";
  workspaceToken: string;
  allowedModules?: string[];
  expiresAt?: string;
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

function calcExpiryIso(preset: string): string {
  if (!preset || preset === "never") return "";
  const days = Number(preset);
  if (!Number.isFinite(days) || days <= 0) return "";
  return new Date(Date.now() + days * 86400 * 1000).toISOString();
}

export default function AdminUserGovernanceHub() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [cf, setCf] = useState<CloudflareConfig>({ accountId: "", zoneId: "", apiTokenMasked: "", accessDomain: "" });
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [emailInput, setEmailInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [planInput, setPlanInput] = useState<"free" | "pro">("pro");
  const [expiryPreset, setExpiryPreset] = useState<string>("never");
  const [selectedModules, setSelectedModules] = useState<string[]>(ALL_MODULE_IDS);
  const [cfEnabled, setCfEnabled] = useState(true);
  const [auditNotes, setAuditNotes] = useState("");
  const [showTokenGuide, setShowTokenGuide] = useState(false);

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

  const applyPreset = (type: "full-pro" | "trial-7" | "friend-gift") => {
    if (type === "full-pro") {
      setPlanInput("pro");
      setExpiryPreset("never");
      setSelectedModules(ALL_MODULE_IDS);
      setAuditNotes("לקוח משלם — גישה מלאה לכל מודולי המותג (עוסק פטור)");
      showNotice("נטען תרחיש: לקוח Pro מלא (כל המודולים ללא הגבלת זמן)");
    } else if (type === "trial-7") {
      setPlanInput("pro");
      setExpiryPreset("7");
      setSelectedModules(["smart-backup", "message-studio", "smartform-pro"]);
      setAuditNotes("טוקן הדגמה והתנסות ל-7 ימים");
      showNotice("נטען תרחיש: הדגמת ניסיון ל-7 ימים");
    } else {
      setPlanInput("pro");
      setExpiryPreset("30");
      setSelectedModules(["smart-backup", "message-studio"]);
      setAuditNotes("פרגון גישה ללא עלות למכר / קולגה ל-30 יום");
      showNotice("נטען תרחיש: פרגון מודולים נבחרים ל-30 יום");
    }
  };

  const toggleModule = (modId: string) => {
    setSelectedModules((prev) =>
      prev.includes(modId) ? prev.filter((x) => x !== modId) : [...prev, modId]
    );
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
            allowedModules: selectedModules.length > 0 ? selectedModules : ALL_MODULE_IDS,
            expiresAt: calcExpiryIso(expiryPreset),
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
        showNotice("המשתמש אושר והונפק עבורו טוקן גישה מותאם אישית!");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerateToken = async (u: ManagedUser, extendDays?: number) => {
    setLoading(true);
    try {
      const nextExpiry = extendDays ? calcExpiryIso(String(extendDays)) : u.expiresAt || "";
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "upsert_user",
          userRecord: {
            ...u,
            planTier: "pro",
            status: "approved",
            generateToken: !extendDays,
            expiresAt: nextExpiry,
          },
        }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.managedUsers)) {
        setUsers(data.managedUsers);
        showNotice(extendDays ? `תוקף הטוקן הוארך ב-${extendDays} ימים עבור ${u.email}` : `הונפק טוקן חדש עבור ${u.email}`);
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
        showNotice(`גישת הטוקן הושעתה עבור ${email} (המשתמש שומר על זכות ייצוא ומחיקת נתוניו).`);
      }
    } finally {
      setLoading(false);
    }
  };

  const copyText = (id: string, text: string, noticeMsg: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showNotice(noticeMsg);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const copyActivationMessage = (u: ManagedUser) => {
    const mods = (u.allowedModules || ALL_MODULE_IDS)
      .map((id) => TANAMI_ENTITLEMENT_MODULES.find((m) => m.id === id)?.title)
      .filter(Boolean)
      .join(" • ");
    const expText = u.expiresAt
      ? `בתוקף עד: ${new Date(u.expiresAt).toLocaleDateString("he-IL")}`
      : "ללא הגבלת זמן";
    const msg = `שלום ${u.fullName}, הרשאת הגישה שלך ל-Tanami360 Studio הופעלה!\n\nטוקן אישי: ${u.workspaceToken}\nמודולים פתוחים: ${mods}\nתוקף: ${expText}\n\nלהפעלה מיידית היכנס לאזור האישי שלך:\nhttps://https://tanami360.com`;
    copyText(`msg_${u.email}`, msg, "הודעת הפעלה מלאה ללקוח הועתקה ללוח!");
  };

  const filtered = users.filter((u) => {
    const q = search.trim().toLowerCase();
    return !q || u.email.toLowerCase().includes(q) || u.fullName.toLowerCase().includes(q);
  });

  return (
    <div dir="rtl" className="space-y-6 text-slate-100">
      <div className="rounded-3xl bg-slate-900/85 border border-sky-500/30 p-5 sm:p-6 space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
          <ShieldCheck className="w-3.5 h-3.5" /> ניהול טוקנים, הרשאות מודולים ותוקף זמן (Governance OS)
        </span>
        <h2 className="text-xl sm:text-2xl font-extrabold text-white">הנפקת טוקן גישה, בחירת מודולים פרטנית ובקרת תוקף</h2>
        <p className="text-xs sm:text-sm text-slate-300">
          שלוט בכל טוקן ברמת מודול ותוקף זמן: הנפק גישה מלאה ללקוחות משלמים, פרגן מודולים נבחרים למכרים או לתקופת ניסיון, והארך או השעה הרשאות בלחיצה.
        </p>
      </div>

      {toast && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs sm:text-sm font-bold">
          {toast}
        </div>
      )}

      {/* הנפקת טוקן מותאם מודולים וזמן */}
      <form onSubmit={handleApproveAndIssueToken} className="rounded-3xl bg-slate-900/85 border border-slate-800 p-5 sm:p-6 space-y-4">
        <h3 className="text-base font-extrabold text-white flex items-center gap-2">
          <Key className="w-4 h-4 text-emerald-400" /> הנפקת טוקן גישה חדש / עדכון הרשאות משתמש
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input type="email" dir="ltr" required value={emailInput} onChange={(e) => setEmailInput(e.target.value)} placeholder="user@example.com *" className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs sm:text-sm text-white" />
          <input type="text" value={nameInput} onChange={(e) => setNameInput(e.target.value)} placeholder="שם מלא / שם עסק" className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs sm:text-sm text-white" />
          <select value={expiryPreset} onChange={(e) => setExpiryPreset(e.target.value)} className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs sm:text-sm text-white">
            <option value="never">תוקף: ללא הגבלת זמן</option>
            <option value="7">תוקף: 7 ימים (הדגמה / ניסיון)</option>
            <option value="30">תוקף: 30 ימים (חודשי)</option>
            <option value="90">תוקף: 90 ימים (רבעוני)</option>
            <option value="365">תוקף: 365 ימים (שנתי)</option>
          </select>
          <input type="text" value={auditNotes} onChange={(e) => setAuditNotes(e.target.value)} placeholder="הערת מעקב (אופציונלי)" className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs sm:text-sm text-white" />
        </div>

        {/* בחירה פרטנית של מודולים */}
        <div className="rounded-2xl bg-slate-950 border border-slate-800 p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-sky-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" /> בחר אילו מודולים ייפתחו בטוקן זה ({selectedModules.length}/{ALL_MODULE_IDS.length}):
            </span>
            <div className="flex items-center gap-2 text-xs">
              <button type="button" onClick={() => setSelectedModules(ALL_MODULE_IDS)} className="text-emerald-400 hover:underline font-bold">
                בחר הכול
              </button>
              <span className="text-slate-600">|</span>
              <button type="button" onClick={() => setSelectedModules(["smart-backup"])} className="text-amber-300 hover:underline font-bold">
                גיבוי חכם בלבד
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {TANAMI_ENTITLEMENT_MODULES.map((mod) => {
              const active = selectedModules.includes(mod.id);
              return (
                <label
                  key={mod.id}
                  className={`flex items-start gap-2 rounded-xl border p-2.5 text-xs cursor-pointer transition ${
                    active ? "border-emerald-500/40 bg-emerald-500/10 text-white" : "border-slate-800 bg-slate-900/60 text-slate-400"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => toggleModule(mod.id)}
                    className="mt-0.5 accent-emerald-500"
                  />
                  <div>
                    <div className="font-bold">{mod.title}</div>
                    <div className="text-[11px] text-slate-400">{mod.shortDesc}</div>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <select value={planInput} onChange={(e) => setPlanInput(e.target.value as "free" | "pro")} className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white">
              <option value="pro">הנפק טוקן פעיל (Pro / מותאם)</option>
              <option value="free">שמור כחשבון בסיסי ללא טוקן</option>
            </select>
            <label className="inline-flex items-center gap-2 text-xs text-slate-300">
              <input type="checkbox" checked={cfEnabled} onChange={(e) => setCfEnabled(e.target.checked)} className="accent-sky-500" />
              <span>הגנת Cloudflare Edge Policy</span>
            </label>
          </div>

          <button type="submit" disabled={loading} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold transition">
            <UserCheck className="w-4 h-4" />
            <span>{loading ? "מעבד..." : "אשר והנפק טוקן מותאם אישית"}</span>
          </button>
        </div>
      </form>

      {/* רשימת מחזיקי טוקנים כולל טוקן הבעלים */}
      <div className="rounded-3xl bg-slate-900/85 border border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-extrabold text-white">טוקנים פעילים וניהול הרשאות בזמן אמת ({users.length})</h3>
          <div className="relative w-64">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="חיפוש לפי מייל או שם..." className="w-full pr-9 pl-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white" />
          </div>
        </div>

        <div className="space-y-3 max-h-[28rem] overflow-y-auto pl-1">
          {filtered.map((u) => {
            const isExpired = Boolean(u.expiresAt && new Date(u.expiresAt).getTime() < Date.now());
            const modCount = Array.isArray(u.allowedModules) ? u.allowedModules.length : ALL_MODULE_IDS.length;
            return (
              <div key={u.email} className="rounded-2xl bg-slate-950 border border-slate-800 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-extrabold text-white">{u.fullName}</span>
                    {u.role === "founder" && (
                      <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40">
                        מייסד ובעלים • Owner Token
                      </span>
                    )}
                    <span className="text-xs text-slate-400 font-mono" dir="ltr">({u.email})</span>
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${isExpired ? "bg-rose-500/20 text-rose-300" : u.planTier === "pro" && u.status === "approved" ? "bg-emerald-500/20 text-emerald-300" : "bg-slate-800 text-slate-300"}`}>
                      {isExpired ? "פג תוקף" : u.planTier === "pro" && u.status === "approved" ? `פעיל (${modCount} מודולים)` : "מושעה / בסיסי"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                      <Clock className="w-3 h-3" />
                      {u.expiresAt ? `עד ${new Date(u.expiresAt).toLocaleDateString("he-IL")}` : "ללא הגבלת זמן"}
                    </span>
                  </div>

                  {u.auditNotes && <p className="text-xs text-slate-400">הערה: {u.auditNotes}</p>}

                  {u.workspaceToken && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <code className="text-xs bg-slate-900 border border-slate-700 px-2.5 py-1 rounded-lg text-sky-300 font-mono" dir="ltr">{u.workspaceToken}</code>
                      <button type="button" onClick={() => copyText(`tok_${u.email}`, u.workspaceToken, "הטוקן הועתק ללוח!")} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 text-xs text-slate-200 hover:bg-slate-700">
                        {copiedId === `tok_${u.email}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>העתק טוקן</span>
                      </button>
                      <button type="button" onClick={() => copyActivationMessage(u)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-xs text-emerald-300 hover:bg-emerald-600 hover:text-white">
                        <Send className="w-3 h-3" />
                        <span>העתק הודעת הפעלה ללקוח</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button type="button" onClick={() => handleRegenerateToken(u)} className="px-3 py-1.5 rounded-xl bg-sky-600/20 border border-sky-500/40 text-sky-300 hover:bg-sky-600 hover:text-white text-xs font-bold">
                    חדש טוקן
                  </button>
                  {u.role !== "founder" && (
                    <>
                      <button type="button" onClick={() => handleRegenerateToken(u, 30)} className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-300 hover:bg-amber-500 hover:text-slate-950 text-xs font-bold">
                        +30 יום
                      </button>
                      <button type="button" onClick={() => handleRevoke(u.email)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-300 hover:bg-rose-600 hover:text-white text-xs font-bold">
                        <UserX className="w-3.5 h-3.5" /> השעה
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* הגדרות Cloudflare */}
      <form onSubmit={handleSaveCloudflare} className="rounded-3xl bg-slate-900/75 border border-amber-500/30 p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-amber-300 flex items-center gap-2">
            <Cloud className="w-4 h-4" /> הגדרות Cloudflare Zero Trust (כספת מנהל)
          </h3>
          <a href="https://cloudflare.com" target="_blank" rel="noopener noreferrer" className="text-xs text-sky-400 hover:underline font-bold">
            Cloudflare Dashboard ↗
          </a>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <input type="text" dir="ltr" value={cf.accountId} onChange={(e) => setCf({ ...cf, accountId: e.target.value })} placeholder="Account ID" className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono" />
          <input type="text" dir="ltr" value={cf.zoneId} onChange={(e) => setCf({ ...cf, zoneId: e.target.value })} placeholder="Zone ID" className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono" />
          <input type="password" dir="ltr" value={cf.apiTokenMasked} onChange={(e) => setCf({ ...cf, apiTokenMasked: e.target.value })} placeholder="Access Policy ID" className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono" />
          <input type="text" dir="ltr" value={cf.accessDomain} onChange={(e) => setCf({ ...cf, accessDomain: e.target.value })} placeholder="https://cloudflareaccess.com" className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono" />
        </div>
        <button type="submit" disabled={loading} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs">
          <Save className="w-3.5 h-3.5" /> שמור הגדרות Cloudflare
        </button>
      </form>

      <div className="flex items-start gap-2 text-xs text-slate-400 bg-slate-900/80 border border-slate-800 rounded-xl p-3.5">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <span>שקיפות והגנת הפרטיות: כל טוקן נבדק בזמן אמת בצד השרת. גם לאחר תפוגת טוקן או השעיה, המשתמש שומר על זכותו המלאה לייצא או למחוק את נתוניו האישיים.</span>
      </div>
    </div>
  );
}