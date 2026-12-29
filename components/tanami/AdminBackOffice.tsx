"use client";
import TrustAndMonetizationAdmin from "@/components/tanami/TrustAndMonetizationAdmin";
import FlowArcadeAdminHub from "@/components/tanami/FlowArcadeAdminHub";
import CommandCenterOS from "@/components/tanami/CommandCenterOS";
import AdminUserGovernanceHub from "@/components/tanami/AdminUserGovernanceHub";
import SmartBackupStudio from "@/components/tanami/SmartBackupStudio";
import SmartMessageStudio from "@/components/tanami/SmartMessageStudio";
import QualityRadarStudio from "@/components/tanami/QualityRadarStudio";
import LiveBrandHubAdmin from "@/components/tanami/LiveBrandHubAdmin";
import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Users, FileText, Wrench, Download, Plus, Trash2, Printer, Shield, ArrowRight } from "lucide-react";
import { TANAMI_TOOLS } from "@/lib/tanami/tools-registry";
import { OrganicMarketingStudio } from "./OrganicMarketingStudio";
import { BrandOperationsHub } from "./BrandOperationsHub";
import { RightsAndGovHub } from "./RightsAndGovHub";
import { AccountingLedgerPanel, LedgerEntry } from "./AccountingLedgerPanel";

export interface CrmRecord {
  id: string;
  name: string;
  contact: string;
  scope: "עסקי" | "אישי" | "שותף";
  status: "ליד חדש" | "באפיון" | "הצעת מחיר" | "פעיל" | "הושלם";
  notes: string;
  nextFollowUp: string;
  source?: string;
}

export interface QuoteRecord {
  id: string;
  clientName: string;
  projectTitle: string;
  amount: number;
  includeVat: boolean;
  date: string;
  status: "טיוטה" | "נשלח" | "אושר ושולם";
}

export default function AdminBackOffice() {
  const [tab, setTab] = useState<"os" | "livehub" | "quality" | "users" | "crm" | "quotes" | "ledger" | "rights" | "marketing" | "tools" | "ops" | "trust" | "flow" | "backup">("os");
  const [operatorMode, setOperatorMode] = useState(false);
  const [crmList, setCrmList] = useState<CrmRecord[]>([]);
  const [quotes, setQuotes] = useState<QuoteRecord[]>([]);
  const [telemetry, setTelemetry] = useState<Record<string, number | string>>({});
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [bizType, setBizType] = useState<"עוסק מורשה" | "עוסק פטור" | "חברה בע״מ">("עוסק מורשה");

  const [cName, setCName] = useState("");
  const [cContact, setCContact] = useState("");
  const [cScope, setCScope] = useState<"עסקי" | "אישי" | "שותף">("עסקי");
  const [cStatus, setCStatus] = useState<CrmRecord["status"]>("ליד חדש");
  const [cNotes, setCNotes] = useState("");
  const [cDate, setCDate] = useState("");

  const [qClient, setQClient] = useState("");
  const [qTitle, setQTitle] = useState("");
  const [qAmount, setQAmount] = useState<number>(3500);
  const [qVat, setQVat] = useState(false);

  const hydrateFromStorage = useCallback(() => {
    try {
      const savedCrm: CrmRecord[] = JSON.parse(localStorage.getItem("tanami_admin_crm") || "[]");
      const inboundRaw: Record<string, unknown>[] = JSON.parse(localStorage.getItem("tanami_admin_inbound_leads") || "[]");
      const savedQuotes: QuoteRecord[] = JSON.parse(localStorage.getItem("tanami_admin_quotes") || "[]");
      const savedTel = JSON.parse(localStorage.getItem("tanami_tools_telemetry") || "{}");

      const existingIds = new Set(savedCrm.map((x) => x.id));
      const mappedInbound: CrmRecord[] = inboundRaw
        .map((l, idx) => {
          const id = `lead-${String(l.id ?? l.created_at ?? idx)}`;
          const contact = [l.phone, l.email].filter(Boolean).join(" | ");
          const notes = [l.platform && `פלטפורמה: ${l.platform}`, l.budget && `תקציב: ${l.budget}`, Array.isArray(l.features) && l.features.length ? `פיצ׳רים: ${l.features.join(", ")}` : ""].filter(Boolean).join(" • ");
          return {
            id,
            name: String(l.name || "ליד מהאתר"),
            contact,
            scope: (l.scope === "אישי" || l.scope === "שותף" ? l.scope : "עסקי") as CrmRecord["scope"],
            status: "ליד חדש" as const,
            notes,
            nextFollowUp: l.created_at ? String(l.created_at).slice(0, 10) : "",
            source: "טופס אתר",
          };
        })
        .filter((item) => !existingIds.has(item.id));

      const mergedCrm = mappedInbound.length > 0 ? [...mappedInbound, ...savedCrm] : savedCrm;
      if (mappedInbound.length > 0) {
        localStorage.setItem("tanami_admin_crm", JSON.stringify(mergedCrm));
        window.dispatchEvent(new Event("tanami:cloud-push"));
      }
      setCrmList(mergedCrm);
      setQuotes(savedQuotes);
      setTelemetry(savedTel);
      setLedger(JSON.parse(localStorage.getItem("tanami_admin_ledger") || "[]"));
    } catch {}
  }, []);

  useEffect(() => {
    hydrateFromStorage();
    window.addEventListener("tanami:cloud-pulled", hydrateFromStorage);
    return () => window.removeEventListener("tanami:cloud-pulled", hydrateFromStorage);
  }, [hydrateFromStorage]);

  const saveCrm = (next: CrmRecord[]) => {
    setCrmList(next);
    localStorage.setItem("tanami_admin_crm", JSON.stringify(next));
    window.dispatchEvent(new Event("tanami:cloud-push"));
  };

  const addCrm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim()) return;
    const item: CrmRecord = { id: String(Date.now()), name: cName, contact: cContact, scope: cScope, status: cStatus, notes: cNotes, nextFollowUp: cDate };
    saveCrm([item, ...crmList]);
    setCName(""); setCContact(""); setCNotes(""); setCDate("");
  };

  const addQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qClient.trim() || !qTitle.trim()) return;
    const item: QuoteRecord = { id: `Q-${Date.now().toString().slice(-5)}`, clientName: qClient, projectTitle: qTitle, amount: qAmount, includeVat: qVat, date: new Date().toLocaleDateString("he-IL"), status: "נשלח" };
    const next = [item, ...quotes];
    setQuotes(next);
    localStorage.setItem("tanami_admin_quotes", JSON.stringify(next));
    window.dispatchEvent(new Event("tanami:cloud-push"));
    setQClient(""); setQTitle("");
  };

  const exportBackup = () => {
    const payload = { exportedAt: new Date().toISOString(), brand: "Tanami360", crmList, quotes, telemetry };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `Tanami360_Full_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#070B14] text-slate-100 pb-16">
      <header className="border-b border-slate-800 bg-slate-950/90 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-sky-400" />
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-white">משרד אחורי מאוחד — Tanami360 OS</h1>
              <p className="text-xs text-slate-400">ניהול קשרים אישי ועסקי, הצעות מחיר, אנליטיקת כלים וגיבויים</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !operatorMode;
                setOperatorMode(next);
                if (next) setTab("livehub");
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition ${operatorMode ? "bg-emerald-600 border-emerald-400 text-white" : "bg-slate-900 border-slate-700 text-emerald-300 hover:border-emerald-500/50"}`}
            >
              {operatorMode ? "מצב עורך תוכן פעיל (חזור למנהל מלא)" : "מצב עורך תוכן (לבן / צוות)"}
            </button>
            <Link href="/tools" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs sm:text-sm text-sky-300 font-semibold">
            <ArrowRight className="w-4 h-4" /> חזרה לאולר הכלים
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        <div className="space-y-3 mb-8 bg-slate-900/60 border border-slate-800/90 rounded-2xl p-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            <button
              type="button"
              onClick={() => setTab("os")}
              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition ${tab === "os" || tab === "livehub" || tab === "ops" || tab === "quality" ? "bg-gradient-to-l from-sky-500 to-indigo-600 text-white shadow-lg" : "bg-slate-950 text-sky-300 border border-slate-800 hover:border-sky-500/40"}`}
            >
              1. מרכז פיקוד ו-Workspace OS
            </button>
            <button
              type="button"
              onClick={() => setTab("users")}
              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition ${tab === "users" ? "bg-emerald-600 text-white shadow-lg" : "bg-slate-950 text-emerald-300 border border-slate-800 hover:border-emerald-500/40"}`}
            >
              2. בקרת משתמשים, אבטחה וטוקנים
            </button>
            <button
              type="button"
              onClick={() => setTab("crm")}
              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition ${tab === "crm" || tab === "quotes" || tab === "ledger" || tab === "rights" ? "bg-cyan-600 text-white shadow-lg" : "bg-slate-950 text-cyan-300 border border-slate-800 hover:border-cyan-500/40"}`}
            >
              3. עסקים, לקוחות ורשויות
            </button>
            <button
              type="button"
              onClick={() => setTab("trust")}
              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition ${tab === "trust" || tab === "marketing" || tab === "tools" || tab === "flow" || tab === "backup" ? "bg-amber-500 text-slate-950 shadow-lg" : "bg-slate-950 text-amber-300 border border-slate-800 hover:border-amber-500/40"}`}
            >
              4. הכנסות, שיווק ותשתית
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800/80">
            {(tab === "os" || tab === "livehub" || tab === "ops" || tab === "quality") && (
              <>
                <button onClick={() => setTab("os")} className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${tab === "os" ? "bg-sky-600 text-white" : "bg-slate-950 text-slate-300 border border-slate-800"}`}>שולחן עבודה ראשי (OS)</button>
                <button onClick={() => setTab("livehub")} className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${tab === "livehub" ? "bg-emerald-600 text-white" : "bg-slate-950 text-emerald-300 border border-emerald-500/40"}`}>תוכן חי, חדשות ו-API חיצוניים</button>
                <button onClick={() => setTab("ops")} className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${tab === "ops" ? "bg-indigo-600 text-white" : "bg-slate-950 text-slate-300 border border-slate-800"}`}>תחזוקה ובקרת מותג</button>
                <button onClick={() => setTab("quality")} className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${tab === "quality" ? "bg-emerald-600 text-white" : "bg-slate-950 text-emerald-300 border border-slate-800"}`}>רדאר איכות ו-E2E (כל הדפים)</button>
              </>
            )}
            {tab === "users" && (
              <span className="text-xs text-emerald-300 font-semibold px-2 py-1">ניהול משתמשים, הנפקת טוקני Cloudflare, הגנה מפני שימוש לרעה וריבונות נתונים</span>
            )}
            {(tab === "crm" || tab === "quotes" || tab === "ledger" || tab === "rights") && (
              <>
                <button onClick={() => setTab("crm")} className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold ${tab === "crm" ? "bg-sky-600 text-white" : "bg-slate-950 text-slate-300 border border-slate-800"}`}><Users className="w-3.5 h-3.5" /> מעקב לקוחות ואישי ({crmList.length})</button>
                <button onClick={() => setTab("quotes")} className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold ${tab === "quotes" ? "bg-sky-600 text-white" : "bg-slate-950 text-slate-300 border border-slate-800"}`}><FileText className="w-3.5 h-3.5" /> הצעות מחיר ({quotes.length})</button>
                <button onClick={() => setTab("ledger")} className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${tab === "ledger" ? "bg-sky-600 text-white" : "bg-slate-950 text-slate-300 border border-slate-800"}`}>הנה״ח ודיווחים ({ledger.length})</button>
                <button onClick={() => setTab("rights")} className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${tab === "rights" ? "bg-emerald-600 text-white" : "bg-slate-950 text-slate-300 border border-slate-800"}`}>זכויות, רשויות ותבניות</button>
              </>
            )}
            {(tab === "trust" || tab === "marketing" || tab === "tools" || tab === "flow" || tab === "backup") && (
              <>
                <button onClick={() => setTab("trust")} className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${tab === "trust" ? "bg-emerald-600 text-white" : "bg-slate-950 text-slate-300 border border-slate-800"}`}>מוניטיזציה, ביקורות וחסויות</button>
                <button onClick={() => setTab("marketing")} className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${tab === "marketing" ? "bg-amber-500 text-slate-950" : "bg-slate-950 text-slate-300 border border-slate-800"}`}>שיווק אורגני ומערבל תכנים</button>
                <button onClick={() => setTab("tools")} className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold ${tab === "tools" ? "bg-sky-600 text-white" : "bg-slate-950 text-slate-300 border border-slate-800"}`}><Wrench className="w-3.5 h-3.5" /> כלים ואנליטיקה ({TANAMI_TOOLS.length})</button>
                <button onClick={() => setTab("flow")} className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${tab === "flow" ? "bg-amber-500 text-slate-950" : "bg-slate-950 text-amber-300 border border-slate-800"}`}>מתחם הפנאי (/flow)</button>
                <button onClick={() => setTab("backup")} className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold ${tab === "backup" ? "bg-emerald-600 text-white" : "bg-slate-950 text-slate-300 border border-slate-800"}`}><Download className="w-3.5 h-3.5" /> גיבוי וסנכרון</button>
              </>
            )}
          </div>
        </div>

        {tab === "os" && !operatorMode && <CommandCenterOS />}
        {(tab === "livehub" || operatorMode) && <LiveBrandHubAdmin operatorMode={operatorMode} />}
        {tab === "quality" && <QualityRadarStudio mode="admin" />}
        {tab === "users" && <AdminUserGovernanceHub />}
        {tab === "crm" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={addCrm} className="lg:col-span-4 bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-bold text-white">הוספת אינטראקציה חדשה</h2>
              <input required value={cName} onChange={(e) => setCName(e.target.value)} placeholder="שם מלא / חברה" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm" />
              <input value={cContact} onChange={(e) => setCContact(e.target.value)} placeholder="טלפון / אימייל / טלגרם" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <select value={cScope} onChange={(e) => setCScope(e.target.value as CrmRecord["scope"])} className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm">
                  <option value="עסקי">סיווג: עסקי</option>
                  <option value="אישי">סיווג: אישי</option>
                  <option value="שותף">סיווג: שותף</option>
                </select>
                <select value={cStatus} onChange={(e) => setCStatus(e.target.value as CrmRecord["status"])} className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm">
                  <option value="ליד חדש">ליד חדש</option>
                  <option value="באפיון">באפיון</option>
                  <option value="הצעת מחיר">הצעת מחיר</option>
                  <option value="פעיל">פעיל</option>
                  <option value="הושלם">הושלם</option>
                </select>
              </div>
              <input type="date" value={cDate} onChange={(e) => setCDate(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-300" />
              <textarea rows={3} value={cNotes} onChange={(e) => setCNotes(e.target.value)} placeholder="פרטים חשובים, סיכום שיחה ומשימות..." className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm" />
              <button type="submit" className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm inline-flex items-center justify-center gap-2"><Plus className="w-4 h-4" /> שמור בתיק מעקב (Auto-Sync)</button>
            </form>
            <div className="lg:col-span-8 space-y-3">
              {crmList.length === 0 ? <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-10 text-center text-slate-400 text-sm">אין עדיין רשומות. הוסף רשומה מימין.</div> : crmList.map((item) => (
                <div key={item.id} className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 flex items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-white">{item.name}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300">{item.scope}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300">{item.status}</span>
                      {item.source && <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300">{item.source}</span>}
                    </div>
                    {item.contact && <p className="text-xs text-slate-400 mt-1">{item.contact}</p>}
                    {item.notes && <p className="text-sm text-slate-300 mt-1">{item.notes}</p>}
                    {item.nextFollowUp && <p className="text-xs text-amber-400 mt-1">מעקב / תאריך: {item.nextFollowUp}</p>}
                  </div>
                  <button onClick={() => saveCrm(crmList.filter((x) => x.id !== item.id))} className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "quotes" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={addQuote} className="lg:col-span-4 bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-bold text-white">הפקת הצעת מחיר / דרישת תשלום</h2>
              <input required value={qClient} onChange={(e) => setQClient(e.target.value)} placeholder="שם הלקוח / העסק" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm" />
              <input required value={qTitle} onChange={(e) => setQTitle(e.target.value)} placeholder="תיאור הפרויקט" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm" />
              <input type="number" min={0} value={qAmount} onChange={(e) => setQAmount(Number(e.target.value))} placeholder="סכום בש״ח (לפני מע״מ)" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm" />
              <label className="flex items-center gap-2 text-sm text-slate-300">
                <input type="checkbox" checked={qVat} onChange={(e) => setQVat(e.target.checked)} className="accent-sky-500" />
                <span>תוספת מע״מ כחוק (18%)</span>
              </label>
              <button type="submit" className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm">צור מסמך ממותג Tanami360</button>
            </form>
            <div className="lg:col-span-8 space-y-3">
              {quotes.map((q) => {
                const total = q.includeVat ? Math.round(q.amount * 1.18) : q.amount;
                return (
                  <div key={q.id} className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-xs text-sky-400 font-semibold">{q.id} • {q.date}</div>
                      <h3 className="font-bold text-white">{q.clientName} — {q.projectTitle}</h3>
                      <p className="text-sm text-emerald-400 font-semibold mt-1">סה״כ לתשלום: ₪{total.toLocaleString()} {q.includeVat ? "(כולל מע״מ)" : ""}</p>
                    </div>
                    <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold"><Printer className="w-4 h-4" /> הדפסה / PDF</button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === "marketing" && <OrganicMarketingStudio />}
        {tab === "ops" && <BrandOperationsHub />}
        {tab === "trust" && <TrustAndMonetizationAdmin />}
        {tab === "flow" && <FlowArcadeAdminHub />}
        {tab === "rights" && <RightsAndGovHub />}
        {tab === "ledger" && <AccountingLedgerPanel entries={ledger} onSaveEntries={(n) => { setLedger(n); localStorage.setItem("tanami_admin_ledger", JSON.stringify(n)); window.dispatchEvent(new Event("tanami:cloud-push")); }} businessType={bizType} onChangeBusinessType={setBizType} />}
        {tab === "tools" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {TANAMI_TOOLS.map((t) => (
              <div key={t.slug} className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-white text-sm">{t.shortTitle}</h3>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 font-bold">שימושים: {Number(telemetry[t.slug] || 0)}</span>
                </div>
                <p className="text-xs text-slate-400">{t.description}</p>
              </div>
            ))}
          </div>
        )}

        {tab === "marketing" && (
          <div className="mt-8">
            <SmartMessageStudio
              mode="admin"
              onSyncSavedMessages={(items) => {
                try {
                  localStorage.setItem("tanami_admin_saved_messages_v1", JSON.stringify(items));
                  window.dispatchEvent(new Event("tanami:cloud-push"));
                } catch {}
              }}
            />
          </div>
        )}

        {tab === "backup" && (
          <SmartBackupStudio
            mode="admin"
            onExportSystemJson={exportBackup}
            onSyncBackupHistory={(entries) => {
              try {
                localStorage.setItem("tanami_admin_backup_audit_v1", JSON.stringify(entries));
                window.dispatchEvent(new Event("tanami:cloud-push"));
              } catch {}
            }}
          />
        )}
      </main>
    </div>
  );
}