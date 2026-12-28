"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Lock, Unlock, Plus, Search, Share2, Trash2, Shield, Cloud, Check, Copy, Eye, EyeOff, ArrowUpLeft, KeyRound } from "lucide-react";
import {
  DEFAULT_MY_VAULT_ADMIN,
  MY_VAULT_AREAS,
  MY_VAULT_CATEGORIES,
  decryptVaultPayload,
  encryptVaultPayload,
  type MyVaultAdminSettings,
  type MyVaultItem,
  type MyVaultShareRecord,
} from "@/lib/tanami/my-vault-engine";

type VaultTab = "home" | "hidden" | "vault" | "shares";

export default function MyVaultApp() {
  const [tab, setTab] = useState<VaultTab>("home");
  const [items, setItems] = useState<MyVaultItem[]>([]);
  const [shares, setShares] = useState<MyVaultShareRecord[]>([]);
  const [adminCfg, setAdminCfg] = useState<MyVaultAdminSettings>(DEFAULT_MY_VAULT_ADMIN);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [pin, setPin] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [syncStatus, setSyncStatus] = useState<"local" | "syncing" | "cloud">("local");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [revealedIds, setRevealedIds] = useState<Record<string, string>>({});

  const [name, setName] = useState("");
  const [category, setCategory] = useState("documents");
  const [area, setArea] = useState<"home" | "office" | "warehouse" | "other">("home");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [secretValue, setSecretValue] = useState("");

  const [shareTitle, setShareTitle] = useState("");
  const [shareContent, setShareContent] = useState("");
  const [shareTarget, setShareTarget] = useState("");
  const [sharePurpose, setSharePurpose] = useState("");
  useEffect(() => {
    const savedItems = localStorage.getItem("tanami_my_vault_items");
    const savedShares = localStorage.getItem("tanami_my_vault_shares");
    const savedPin = localStorage.getItem("tanami_my_vault_pin");
    if (savedItems) setItems(JSON.parse(savedItems));
    if (savedShares) setShares(JSON.parse(savedShares));
    if (savedPin) setPin(savedPin);

    fetch("/api/public/state")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.monetization?.myVault) {
          setAdminCfg({ ...DEFAULT_MY_VAULT_ADMIN, ...d.monetization.myVault });
        }
      })
      .catch(() => {});

    fetch("/api/user/workspace")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.workspace?.myVaultData) {
          if (Array.isArray(d.workspace.myVaultData.items)) setItems(d.workspace.myVaultData.items);
          if (Array.isArray(d.workspace.myVaultData.shares)) setShares(d.workspace.myVaultData.shares);
          setSyncStatus("cloud");
        }
      })
      .catch(() => {});
  }, []);

  const persistAll = async (nextItems: MyVaultItem[], nextShares: MyVaultShareRecord[]) => {
    setItems(nextItems);
    setShares(nextShares);
    localStorage.setItem("tanami_my_vault_items", JSON.stringify(nextItems));
    localStorage.setItem("tanami_my_vault_shares", JSON.stringify(nextShares));
    if (!adminCfg.allowCloudSync) return;
    setSyncStatus("syncing");
    try {
      const res = await fetch("/api/user/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ myVaultData: { items: nextItems, shares: nextShares, updatedAt: new Date().toISOString() } }),
      });
      setSyncStatus(res.ok ? "cloud" : "local");
    } catch {
      setSyncStatus("local");
    }
  };

  const handleSetOrUnlockPin = () => {
    if (pinInput.trim().length < 4) {
      setPinError("הזן קוד PIN בן 4 ספרות לפחות");
      return;
    }
    if (!pin) {
      setPin(pinInput.trim());
      localStorage.setItem("tanami_my_vault_pin", pinInput.trim());
      setUnlocked(true);
      setPinError("");
      setPinInput("");
      return;
    }
    if (pinInput.trim() === pin) {
      setUnlocked(true);
      setPinError("");
      setPinInput("");
    } else {
      setPinError("קוד PIN שגוי");
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const section: "home" | "hidden" | "vault" = tab === "hidden" ? "hidden" : tab === "vault" ? "vault" : "home";
    let finalSecret = secretValue.trim();
    if (finalSecret && pin && adminCfg.enforceAes256) {
      finalSecret = await encryptVaultPayload(finalSecret, pin);
    }
    const newItem: MyVaultItem = {
      id: "mv_" + Date.now(),
      name: name.trim(),
      category,
      area,
      location: location.trim(),
      notes: notes.trim(),
      tags: [],
      section,
      secretValue: finalSecret || undefined,
      updatedAt: new Date().toISOString(),
    };
    await persistAll([newItem, ...items], shares);
    setName("");
    setLocation("");
    setNotes("");
    setSecretValue("");
  };

  const handleAddShare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shareTitle.trim() || !shareContent.trim()) return;
    const rec: MyVaultShareRecord = {
      id: "sh_" + Date.now(),
      shareType: "quick",
      title: shareTitle.trim(),
      content: shareContent.trim(),
      targetPerson: shareTarget.trim() || "כללי",
      purpose: sharePurpose.trim() || "שיתוף מהיר",
      createdAt: new Date().toISOString(),
    };
    await persistAll(items, [rec, ...shares]);
    setShareTitle("");
    setShareContent("");
    setShareTarget("");
    setSharePurpose("");
  };

  const toggleReveal = async (item: MyVaultItem) => {
    if (revealedIds[item.id]) {
      const next = { ...revealedIds };
      delete next[item.id];
      setRevealedIds(next);
      return;
    }
    const raw = item.secretValue || "";
    const dec = pin ? await decryptVaultPayload(raw, pin) : raw;
    setRevealedIds({ ...revealedIds, [item.id]: dec || "נדרש PIN לפענוח" });
  };

  const copyToClip = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };
  const filteredItems = items.filter((it) => {
    if (it.section !== tab) return false;
    if (catFilter !== "all" && it.category !== catFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return it.name.toLowerCase().includes(q) || it.location.toLowerCase().includes(q) || it.notes.toLowerCase().includes(q);
    }
    return true;
  });

  const needsPin = (tab === "hidden" || tab === "vault") && !unlocked;

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex items-center gap-3">
          <img src="/images/studio/tanami360_my_vault.jpg" alt="Tanami360 My-Vault" className="h-12 w-12 rounded-2xl border border-indigo-500/40 object-cover shadow-lg" />
          <div>
            <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
              Tanami360 My-Vault — הכספת החכמה והמאובטחת
              <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs text-indigo-300 border border-indigo-500/30">AES-256-GCM</span>
            </h2>
            <p className="text-xs text-slate-400">{adminCfg.announcementBanner}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-slate-300">
            <Cloud className="h-3.5 w-3.5 text-emerald-400" />
            {syncStatus === "cloud" ? "מסונכרן לענן" : syncStatus === "syncing" ? "מסנכרן..." : "שמור מקומית בדפדפן"}
          </span>
          {unlocked && (
            <button type="button" onClick={() => setUnlocked(false)} className="inline-flex items-center gap-1 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-amber-300">
              <Lock className="h-3.5 w-3.5" /> נעל כספת
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: "home", label: "בית ומיקומים", count: items.filter((i) => i.section === "home").length },
          { id: "hidden", label: "מיקום נסתר (PIN)", count: items.filter((i) => i.section === "hidden").length },
          { id: "vault", label: "כספת סודות וסיסמאות", count: items.filter((i) => i.section === "vault").length },
          { id: "shares", label: "שיתופים מהירים", count: shares.length },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as VaultTab)}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold transition ${
              tab === t.id ? "bg-indigo-600 text-white shadow-lg" : "bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700"
            }`}
          >
            <span>{t.label}</span>
            <span className="rounded-full bg-black/30 px-2 py-0.5 text-[11px]">{t.count}</span>
          </button>
        ))}
      </div>

      {needsPin ? (
        <div className="mx-auto max-w-md rounded-3xl border border-slate-800 bg-slate-900/90 p-6 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-400">
            <KeyRound className="h-6 w-6" />
          </div>
          <h3 className="text-base font-bold text-white">{pin ? "נדרש קוד PIN לפתיחת האזור המוגן" : "הגדר קוד PIN אישי (4-6 ספרות)"}</h3>
          <p className="text-xs text-slate-400">הקוד משמש להצפנת הסודות ב-AES-256 בדפדפן לפני הסנכרון לענן.</p>
          <input
            type="password"
            inputMode="numeric"
            dir="ltr"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="••••"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-center text-lg tracking-widest text-white"
          />
          {pinError && <div className="text-xs text-rose-400">{pinError}</div>}
          <button type="button" onClick={handleSetOrUnlockPin} className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-500">
            {pin ? "פתח נעילה" : "שמור PIN ופתח כספת"}
          </button>
        </div>
      ) : tab === "shares" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleAddShare} className="lg:col-span-5 rounded-3xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
            <div className="text-sm font-bold text-white">יצירת כרטיס שיתוף מהיר</div>
            <input value={shareTitle} onChange={(e) => setShareTitle(e.target.value)} placeholder="כותרת (לדוגמה: קוד כניסה למשרד / פרטי העברה)" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white" required />
            <textarea value={shareContent} onChange={(e) => setShareContent(e.target.value)} placeholder="תוכן לשליחה מהירה..." rows={3} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white" required />
            <div className="grid grid-cols-2 gap-2">
              <input value={shareTarget} onChange={(e) => setShareTarget(e.target.value)} placeholder="למי מיועד?" className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white" />
              <input value={sharePurpose} onChange={(e) => setSharePurpose(e.target.value)} placeholder="מטרה" className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white" />
            </div>
            <button type="submit" className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-500">שמור כרטיס שיתוף</button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {shares.length === 0 ? (
              <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-8 text-center">
                <img src="/my-vault-assets/empty-shares.png" alt="אין שיתופים" className="mx-auto h-24 w-24 object-contain opacity-80" />
                <div className="mt-3 text-sm font-bold text-white">אין כרטיסי שיתוף עדיין</div>
              </div>
            ) : (
              shares.map((s) => (
                <div key={s.id} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-white">{s.title} <span className="text-xs font-normal text-slate-400">({s.targetPerson})</span></div>
                    <div className="text-xs text-slate-300 mt-1">{s.content}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => copyToClip(s.id, `${s.title}: ${s.content}`)} className="rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-200" title="העתק">
                      {copiedId === s.id ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                    </button>
                    <a href={("https://" + "wa.me/?text=") + encodeURIComponent(s.title + "\n" + s.content)} target="_blank" rel="noreferrer" className="rounded-xl bg-emerald-600/20 border border-emerald-500/30 px-3 py-2 text-xs font-bold text-emerald-300">
                      WhatsApp
                    </a>
                    <button type="button" onClick={() => persistAll(items, shares.filter((x) => x.id !== s.id))} className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleAddItem} className="lg:col-span-5 rounded-3xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
            <div className="text-sm font-bold text-white flex items-center gap-2">
              <Plus className="h-4 w-4 text-indigo-400" />
              הוספה אל: {tab === "home" ? "בית ומיקומים" : tab === "hidden" ? "מיקום נסתר" : "כספת סודות מוצפנת"}
            </div>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="שם הפריט / המסמך / הקוד" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white" required />
            <div className="grid grid-cols-2 gap-2">
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white">
                {MY_VAULT_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.label}</option>)}
              </select>
              <select value={area} onChange={(e) => setArea(e.target.value as "home" | "office" | "warehouse" | "other")} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white">
                {MY_VAULT_AREAS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
              </select>
            </div>
            <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="מיקום מדויק (חדר, ארון, מדף, קופסה...)" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white" />
            {tab === "vault" && (
              <input type="password" value={secretValue} onChange={(e) => setSecretValue(e.target.value)} placeholder="ערך סודי / סיסמה / קוד (יוצפן ב-AES-256)" className="w-full rounded-xl border border-indigo-500/40 bg-slate-950 px-3 py-2 text-xs text-white" />
            )}
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="הערות נוספות..." rows={2} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white" />
            <button type="submit" className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-500">שמור בכספת</button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap gap-2">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-slate-400 absolute right-3 top-2.5" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="חיפוש לפי שם, מיקום או הערה..." className="w-full rounded-xl border border-slate-800 bg-slate-900 pr-9 pl-3 py-2 text-xs text-white" />
              </div>
              <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white">
                <option value="all">כל הקטגוריות</option>
                {MY_VAULT_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>

            {filteredItems.length === 0 ? (
              <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-8 text-center">
                <img src={tab === "vault" ? "/my-vault-assets/empty-vault.png" : tab === "hidden" ? "/my-vault-assets/empty-hidden.png" : "/my-vault-assets/empty-home.png"} alt="ריק" className="mx-auto h-24 w-24 object-contain opacity-80" />
                <div className="mt-3 text-sm font-bold text-white">אין פריטים להצגה באזור זה</div>
              </div>
            ) : (
              filteredItems.map((it) => {
                const catObj = MY_VAULT_CATEGORIES.find((c) => c.id === it.category);
                return (
                  <div key={it.id} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-white flex items-center gap-2">
                        <span>{catObj?.icon || "📦"}</span>
                        <span>{it.name}</span>
                        <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-normal text-slate-300">{catObj?.label}</span>
                      </div>
                      {it.location && <div className="text-xs text-indigo-300">📍 מיקום: {it.location}</div>}
                      {it.notes && <div className="text-xs text-slate-400">{it.notes}</div>}
                      {it.secretValue && (
                        <div className="mt-2 flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-slate-950 px-3 py-1.5 text-xs font-mono text-emerald-300">
                          <span>{revealedIds[it.id] ? revealedIds[it.id] : "••••••••••••••••"}</span>
                          <button type="button" onClick={() => toggleReveal(it)} className="text-xs text-slate-400 hover:text-white">
                            {revealedIds[it.id] ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      )}
                    </div>
                    <button type="button" onClick={() => persistAll(items.filter((x) => x.id !== it.id), shares)} className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
