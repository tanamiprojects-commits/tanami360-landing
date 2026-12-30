"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Lock, Plus, Search, Trash2, Shield, Cloud, Check, Copy, Eye, EyeOff,
  KeyRound, Camera, Video, Sparkles, Clock, Wrench, ArrowLeft, CheckCircle2,
  Image as ImageIcon, X, Crown, Download, Users, Tag,
} from "lucide-react";
import {
  DEFAULT_MY_VAULT_ADMIN, MY_VAULT_AREAS, MY_VAULT_CATEGORIES, PRO_SHARE_TEMPLATES,
  compressVaultMediaFile, decryptVaultPayload, encryptVaultPayload,
  type MyVaultAdminSettings, type MyVaultItem, type MyVaultMediaAttachment, type MyVaultShareRecord,
} from "@/lib/tanami/my-vault-engine";
import { playSensoryCue } from "@/lib/tanami/sensory-engine";

type VaultTab = "home" | "hidden" | "vault" | "shares" | "family";

const QUICK_ITEM_PRESETS: Record<
  "home" | "hidden" | "vault",
  Array<{ label: string; name: string; category: string; area: "home" | "office" | "warehouse"; location: string; tags: string[]; notes: string }>
> = {
  home: [
    { label: "תיק מסמכים ודרכונים", name: "תיק דרכונים ותעודות", category: "documents", area: "home", location: "חדר שינה — ארון עליון מדף שמאל", tags: ["דרכון", "משפחה", "טיסות"], notes: "כולל דרכונים בתוקף ותעודות לידה" },
    { label: "מפתח רזרבי לבית / רכב", name: "צרור מפתחות רזרבי", category: "keys", area: "home", location: "מבואת כניסה — מגירה עליונה", tags: ["מפתח", "חירום", "חניון"], notes: "מפתח דירה + שלט חניון" },
    { label: "אחריות וציוד אלקטרוני", name: "תיקיית חשבוניות ואחריות", category: "electronics", area: "office", location: "משרד — קלסר כחול מדף 2", tags: ["אחריות", "מחשב", "חשבונית"], notes: "אחריות מחשב נייד ומסכים" },
  ],
  hidden: [
    { label: "נקודת מסתור למפתח חירום", name: "קופסת מפתח חירום מוסתרת", category: "keys", area: "home", location: "מרפסת שירות — מאחורי ארון אחסון", tags: ["מסתור", "חירום"], notes: "מיועד למקרה חירום בלבד" },
    { label: "מעטפת מזומן לשעת חירום", name: "רזרבת מזומן חירום", category: "cash", area: "home", location: "ספרייה — בתוך קופסת ספר חלולה", tags: ["מזומן", "רזרבה"], notes: "סכום גיבוי זמין" },
    { label: "תכשיטים ופריטי ערך", name: "נרתיק תכשיטים ושעונים", category: "jewelry", area: "home", location: "ארון בגדים — תא כפול נסתר", tags: ["תכשיטים", "ביטוח"], notes: "פריטים מבוטחים" },
  ],
  vault: [
    { label: "קוד כספת פיזית", name: "קוד כספת ביתית / משרדית", category: "keys", area: "office", location: "כספת קיר", tags: ["כספת", "קוד"], notes: "קוד פתיחה ראשי + מפתח גיבוי" },
    { label: "גיבוי ארנק קריפטו (Seed)", name: "ביטוי שחזור ארנק קר", category: "crypto", area: "home", location: "לוחית מתכת בכספת", tags: ["קריפטו", "Seed"], notes: "12/24 מילות שחזור מוצפנות" },
    { label: "סיסמת ראוטר ומצלמות", name: "גישת ניהול רשת ואבטחה", category: "electronics", area: "office", location: "ארון תקשורת", tags: ["WiFi", "מצלמות"], notes: "Admin credentials" },
  ],
};

const TAB_HERO_IMAGES: Record<VaultTab, { src: string; title: string; subtitle: string }> = {
  home: {
    src: "/images/studio/vault-home-locations-hero.jpg",
    title: "בית, משרד ומיקומים מדויקים",
    subtitle: "תעד היכן שמרת כל מסמך, מפתח, ציוד או פריט חשוב — עם צילום מהיר, תגיות וחיפוש מיידי.",
  },
  hidden: {
    src: "/images/studio/tanami360_my_vault.jpg",
    title: "אזור מיקומים נסתרים מוגן PIN",
    subtitle: "שמירה דיסקרטית של נקודות מסתור, מפתחות חירום ופריטי ערך מאחורי שכבת נעילה אישית.",
  },
  vault: {
    src: "/images/studio/crypto-vaults-hero.jpg",
    title: "כספת סודות וסיסמאות בהצפנת AES-256-GCM",
    subtitle: "כל סוד מוצפן מקומית בדפדפן לפני הסנכרון לענן — אפס גישה חיצונית לתוכן.",
  },
  shares: {
    src: "/images/studio/vault-quick-shares-hero.jpg",
    title: "מרכז שיתוף חכם לבעלי מקצוע, שליחים ואורחים",
    subtitle: "שליחת קוד לבניין, מיקום מפתח או הנחיות גישה לטכנאי עם תוקף זמן אוטומטי והעתקה בלחיצה.",
  },
  family: {
    src: "/images/studio/vault-home-locations-hero.jpg",
    title: "שיתוף משפחתי וסנכרון בין מכשירים (My-Vault Pro)",
    subtitle: "שתף מיקומי מפתחות, מסמכי חירום ותעודות עם בני משפחה מורשים מכל טלפון ומחשב.",
  },
};
export default function MyVaultApp() {
  const [tab, setTab] = useState<VaultTab>("home");
  const [items, setItems] = useState<MyVaultItem[]>([]);
  const [shares, setShares] = useState<MyVaultShareRecord[]>([]);
  const [familyMembers, setFamilyMembers] = useState<Array<{ id: string; name: string; role: string; addedAt: string }>>([]);
  const [familyNameInput, setFamilyNameInput] = useState("");
  const [familyRoleInput, setFamilyRoleInput] = useState("בן/בת זוג");
  const [isPro, setIsPro] = useState(false);
  const [planNotice, setPlanNotice] = useState<string | null>(null);
  const [hideStorageBanner, setHideStorageBanner] = useState(false);
  const [adminCfg, setAdminCfg] = useState<MyVaultAdminSettings>(DEFAULT_MY_VAULT_ADMIN);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [pin, setPin] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [showPinGate, setShowPinGate] = useState(false);
  const [pendingActionLabel, setPendingActionLabel] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<"local" | "syncing" | "cloud">("local");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [revealedIds, setRevealedIds] = useState<Record<string, string>>({});

  const [name, setName] = useState("");
  const [category, setCategory] = useState("documents");
  const [area, setArea] = useState<"home" | "office" | "warehouse" | "other">("home");
  const [location, setLocation] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [notes, setNotes] = useState("");
  const [secretValue, setSecretValue] = useState("");
  const [mediaAttachment, setMediaAttachment] = useState<MyVaultMediaAttachment | null>(null);
  const [mediaBusy, setMediaBusy] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);

  const [shareType, setShareType] = useState<MyVaultShareRecord["shareType"]>("building_code");
  const [shareTitle, setShareTitle] = useState("");
  const [shareContent, setShareContent] = useState("");
  const [shareTarget, setShareTarget] = useState("");
  const [sharePurpose, setSharePurpose] = useState("");
  const [shareExpiryHours, setShareExpiryHours] = useState(24);

  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const savedItems = localStorage.getItem("tanami_my_vault_items");
      const savedShares = localStorage.getItem("tanami_my_vault_shares");
      const savedFamily = localStorage.getItem("tanami_my_vault_family");
      const savedPin = localStorage.getItem("tanami_my_vault_pin");
      const savedPro = localStorage.getItem("tanami_pro_unlocked");
      if (savedItems) setItems(JSON.parse(savedItems));
      if (savedShares) setShares(JSON.parse(savedShares));
      if (savedFamily) setFamilyMembers(JSON.parse(savedFamily));
      if (savedPin) setPin(savedPin);
      if (savedPro === "true") setIsPro(true);
    } catch {}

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
        const ws = d?.workspace;
        const proDetected = Boolean(ws?.isPro || ws?.plan === "pro" || d?.isAdmin);
        if (proDetected) {
          setIsPro(true);
          try { localStorage.setItem("tanami_pro_unlocked", "true"); } catch {}
        }
        if (ws?.myVaultData) {
          if (Array.isArray(ws.myVaultData.items)) setItems(ws.myVaultData.items);
          if (Array.isArray(ws.myVaultData.shares)) setShares(ws.myVaultData.shares);
          if (Array.isArray(ws.myVaultData.familyMembers)) setFamilyMembers(ws.myVaultData.familyMembers);
          if (proDetected) setSyncStatus("cloud");
        }
      })
      .catch(() => {});
  }, []);

  const persistAll = async (
    nextItems: MyVaultItem[],
    nextShares: MyVaultShareRecord[],
    nextFamily = familyMembers
  ) => {
    setItems(nextItems);
    setShares(nextShares);
    setFamilyMembers(nextFamily);
    try {
      localStorage.setItem("tanami_my_vault_items", JSON.stringify(nextItems));
      localStorage.setItem("tanami_my_vault_shares", JSON.stringify(nextShares));
      localStorage.setItem("tanami_my_vault_family", JSON.stringify(nextFamily));
    } catch {}
    if (!isPro || !adminCfg.allowCloudSync) {
      setSyncStatus("local");
      return;
    }
    setSyncStatus("syncing");
    try {
      const res = await fetch("/api/user/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          myVaultData: {
            items: nextItems,
            shares: nextShares,
            familyMembers: nextFamily,
            stats: {
              totalItems: nextItems.length,
              hiddenItems: nextItems.filter((i) => i.section === "hidden").length,
              encryptedSecrets: nextItems.filter((i) => i.section === "vault").length,
              activeShares: nextShares.length,
              familyCount: nextFamily.length,
            },
            updatedAt: new Date().toISOString(),
          },
        }),
      });
      setSyncStatus(res.ok ? "cloud" : "local");
    } catch {
      setSyncStatus("local");
    }
  };
  const handleSetOrUnlockPin = () => {
    if (pinInput.trim().length < 4) {
      setPinError("הזן קוד PIN בן 4 ספרות לפחות");
      playSensoryCue("error");
      return;
    }
    if (!pin) {
      setPin(pinInput.trim());
      localStorage.setItem("tanami_my_vault_pin", pinInput.trim());
      setUnlocked(true);
      setShowPinGate(false);
      setPinError("");
      setPinInput("");
      playSensoryCue("success");
      return;
    }
    if (pinInput.trim() === pin) {
      setUnlocked(true);
      setShowPinGate(false);
      setPinError("");
      setPinInput("");
      playSensoryCue("success");
    } else {
      setPinError("קוד PIN שגוי");
      playSensoryCue("error");
    }
  };

  const applyItemPreset = (preset: {
    label: string;
    name: string;
    category: string;
    area: "home" | "office" | "warehouse";
    location: string;
    tags: string[];
    notes: string;
  }) => {
    playSensoryCue("click");
    setName(preset.name);
    setCategory(preset.category);
    setArea(preset.area);
    setLocation(preset.location);
    setTagsInput(preset.tags.join(", "));
    setNotes(preset.notes);
    if ((tab === "hidden" || tab === "vault") && !unlocked) {
      setPendingActionLabel(preset.label);
      setShowPinGate(true);
    }
  };

  const handleMediaSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMediaBusy(true);
    setMediaError(null);
    playSensoryCue("click");
    try {
      const compressed = await compressVaultMediaFile(file);
      setMediaAttachment(compressed);
      playSensoryCue("success");
    } catch (err) {
      setMediaError(err instanceof Error ? err.message : "שגיאה בעיבוד הקובץ");
      playSensoryCue("error");
    } finally {
      setMediaBusy(false);
      e.target.value = "";
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setPlanNotice(null);
    if (!name.trim()) return;
    if (!isPro && items.length >= adminCfg.freeItemsLimit) {
      setPlanNotice(`הגעת למגבלת ${adminCfg.freeItemsLimit} הפריטים של המסלול החינמי. שדרג ל-My-Vault Pro לפריטים ללא הגבלה, סנכרון ענן ושיתוף משפחתי.`);
      playSensoryCue("error");
      return;
    }
    const section: "home" | "hidden" | "vault" = tab === "hidden" ? "hidden" : tab === "vault" ? "vault" : "home";
    let finalSecret = secretValue.trim();
    if (finalSecret && pin && adminCfg.enforceAes256) {
      finalSecret = await encryptVaultPayload(finalSecret, pin);
    }
    const parsedTags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const newItem: MyVaultItem = {
      id: "mv_" + Date.now(),
      name: name.trim(),
      category,
      area,
      location: location.trim(),
      notes: notes.trim(),
      tags: parsedTags,
      section,
      secretValue: finalSecret || undefined,
      media: mediaAttachment || undefined,
      updatedAt: new Date().toISOString(),
    };
    await persistAll([newItem, ...items], shares);
    playSensoryCue("success");
    setName("");
    setLocation("");
    setTagsInput("");
    setNotes("");
    setSecretValue("");
    setMediaAttachment(null);
    setMediaError(null);
  };

  const handleExportVault = () => {
    playSensoryCue("click");
    if (isPro) {
      const fullPayload = {
        exportedAt: new Date().toISOString(),
        plan: "My-Vault Pro (Full Encrypted Backup)",
        items,
        shares,
        familyMembers,
      };
      const blob = new Blob([JSON.stringify(fullPayload, null, 2)], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `tanami360-my-vault-pro-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      return;
    }
    const summaryLines = items.slice(0, 10).map(
      (it, idx) => `${idx + 1}. ${it.name} | מיקום: ${it.location || "לא צוין"} | קטגוריה: ${it.category}`
    );
    const txt = [
      "Tanami360 My-Vault — ייצוא תקציר (מסלול חינמי — ללא מדיה וגיבוי ענן מלא)",
      `תאריך: ${new Date().toLocaleDateString("he-IL")}`,
      "--------------------------------------------------",
      ...(summaryLines.length ? summaryLines : ["אין פריטים בכספת."]),
    ].join("\n");
    const blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tanami360-my-vault-free-summary.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const applyShareTemplate = (tplId: MyVaultShareRecord["shareType"]) => {
    playSensoryCue("click");
    const found = PRO_SHARE_TEMPLATES.find((t) => t.id === tplId);
    if (!found) return;
    setShareType(found.id);
    setShareTitle(found.title);
    setSharePurpose(found.purpose);
    if (!shareContent.trim()) {
      setShareContent(found.placeholderContent);
    }
  };

  const handleAddShare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shareTitle.trim() || !shareContent.trim()) return;
    const now = new Date();
    const expiresAt =
      shareExpiryHours > 0 ? new Date(now.getTime() + shareExpiryHours * 60 * 60 * 1000).toISOString() : undefined;
    const expiryLabel =
      shareExpiryHours === 1
        ? "תקף לשעה אחת"
        : shareExpiryHours === 24
        ? "תקף ל-24 שעות"
        : shareExpiryHours === 168
        ? "תקף לשבוע"
        : "ללא הגבלת זמן";

    const rec: MyVaultShareRecord = {
      id: "sh_" + Date.now(),
      shareType,
      title: shareTitle.trim(),
      content: shareContent.trim(),
      targetPerson: shareTarget.trim() || "בעל מקצוע / אורח",
      purpose: sharePurpose.trim() || "גישה מבוקרת",
      expiresAt,
      expiryLabel,
      createdAt: now.toISOString(),
    };
    await persistAll(items, [rec, ...shares]);
    playSensoryCue("success");
    setShareTitle("");
    setShareContent("");
    setShareTarget("");
    setSharePurpose("");
  };

  const handleAddFamilyMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPro || !familyNameInput.trim()) return;
    const next = [
      { id: "fam_" + Date.now(), name: familyNameInput.trim(), role: familyRoleInput, addedAt: new Date().toLocaleDateString("he-IL") },
      ...familyMembers,
    ];
    await persistAll(items, shares, next);
    playSensoryCue("success");
    setFamilyNameInput("");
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
    playSensoryCue("click");
    setTimeout(() => setCopiedId(null), 1600);
  };

  const globalSearchActive = search.trim().length > 0;
  const filteredItems = items.filter((it) => {
    if (!globalSearchActive && it.section !== tab) return false;
    if (catFilter !== "all" && it.category !== catFilter) return false;
    if (globalSearchActive) {
      const q = search.toLowerCase();
      return (
        it.name.toLowerCase().includes(q) ||
        it.location.toLowerCase().includes(q) ||
        it.notes.toLowerCase().includes(q) ||
        (Array.isArray(it.tags) && it.tags.some((tg) => tg.toLowerCase().includes(q)))
      );
    }
    return true;
  });

  const needsPin = (tab === "hidden" || tab === "vault") && !unlocked;
  const heroInfo = TAB_HERO_IMAGES[tab];
  return (
    <div dir="rtl" className="space-y-6">
      {!isPro && !hideStorageBanner && items.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-950/20 px-4 py-2.5 text-xs text-amber-100">
          <div className="flex items-center gap-2 leading-relaxed">
            <Shield className="h-4 w-4 text-amber-400 shrink-0" />
            <span>
              <strong>הנתונים נשמרים מקומית בדפדפן זה</strong> (גם לאחר כיבוי המחשב), אך ניקוי נתוני גלישה עלול למחוק אותם. מומלץ להוריד גיבוי או לעבור לסנכרון ענן ב-Pro.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            <button type="button" onClick={handleExportVault} className="rounded-lg border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 font-bold text-amber-200 hover:bg-amber-500/25 transition">
              ייצוא גיבוי
            </button>
            <Link href="/pricing" className="rounded-lg bg-amber-500 px-2.5 py-1 font-black text-slate-950 hover:bg-amber-400 transition">
              סנכרון ענן Pro
            </Link>
            <button type="button" onClick={() => setHideStorageBanner(true)} className="rounded-lg p-1 text-amber-300/70 hover:text-white" aria-label="סגור הודעה">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
      <div className="relative overflow-hidden rounded-3xl border border-indigo-500/30 bg-slate-900 shadow-2xl">
        <img src={heroInfo.src} alt={heroInfo.title} className="h-44 sm:h-52 w-full object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent" />
        <div className="relative -mt-36 sm:-mt-40 p-5 sm:p-7 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-extrabold text-indigo-200 border border-indigo-400/30">
                <Shield className="h-3.5 w-3.5" /> Tanami360 My-Vault · AES-256-GCM
              </span>
              {isPro ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-black text-amber-300 border border-amber-400/40">
                  <Crown className="h-3.5 w-3.5" /> My-Vault Pro פעיל
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-800/90 px-3 py-1 text-xs font-bold text-slate-300 border border-slate-700">
                  מסלול חינמי ({items.length}/{adminCfg.freeItemsLimit} פריטים מקומית)
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">{heroInfo.title}</h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{heroInfo.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs shrink-0">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-950/90 px-3.5 py-2 text-slate-200 font-semibold">
              <Cloud className={`h-3.5 w-3.5 ${isPro && syncStatus === "cloud" ? "text-emerald-400" : "text-amber-400"}`} />
              {!isPro ? "אחסון מקומי (1 מכשיר)" : syncStatus === "cloud" ? "מסונכרן לענן ולאדמין" : syncStatus === "syncing" ? "מסנכרן..." : "מוכן לסנכרון ענן"}
            </span>
            <button
              type="button"
              onClick={handleExportVault}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3.5 py-2 text-sky-200 font-bold hover:bg-sky-500/25 transition"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{isPro ? "גיבוי מלא (JSON)" : "ייצוא תקציר (חינם)"}</span>
            </button>
            {!isPro && (
              <Link
                href="/pricing"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-l from-amber-500 to-orange-500 px-3.5 py-2 text-slate-950 font-black hover:opacity-95 transition"
              >
                <Crown className="h-3.5 w-3.5" /> שדרוג ל-Pro
              </Link>
            )}
            {unlocked && (
              <button
                type="button"
                onClick={() => { setUnlocked(false); setShowPinGate(false); playSensoryCue("click"); }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 text-amber-200 font-bold hover:bg-amber-500/25 transition"
              >
                <Lock className="h-3.5 w-3.5" /> נעל כספת
              </button>
            )}
          </div>
        </div>
      </div>

      {planNotice && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs sm:text-sm font-bold text-amber-200">{planNotice}</div>
          <Link href="/pricing" className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-black text-slate-950 shrink-0 text-center">
            מעבר למסלולי Pro ←
          </Link>
        </div>
      )}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "home", label: "בית ומיקומים", count: items.filter((i) => i.section === "home").length },
            { id: "hidden", label: "מיקום נסתר (PIN)", count: items.filter((i) => i.section === "hidden").length },
            { id: "vault", label: "כספת סודות וסיסמאות", count: items.filter((i) => i.section === "vault").length },
            { id: "shares", label: "שיתוף לבעלי מקצוע", count: shares.length },
            { id: "family", label: "שיתוף משפחתי (Pro)", count: familyMembers.length },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => { setTab(t.id as VaultTab); setShowPinGate(false); setPendingActionLabel(null); playSensoryCue("click"); }}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold transition ${
                tab === t.id ? "bg-indigo-600 text-white shadow-lg border border-indigo-400/40" : "bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700"
              }`}
            >
              <span>{t.label}</span>
              <span className="rounded-full bg-black/30 px-2 py-0.5 text-[11px]">{t.count}</span>
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-80">
          <Search className="h-4 w-4 text-slate-400 absolute right-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="חיפוש חכם בכל הכספת (פריט, מיקום, תגית)..."
            className="w-full rounded-2xl border border-slate-800 bg-slate-900/90 pr-10 pl-3 py-2 text-xs text-white placeholder:text-slate-400 focus:border-indigo-500/50 focus:outline-none"
          />
        </div>
      </div>

      {tab === "family" ? (
        <div className="rounded-3xl border border-indigo-500/30 bg-slate-900/85 p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-300">
                <Users className="h-4 w-4" /> שיתוף משפחתי וסנכרון רב-מכשירים (My-Vault Pro)
              </span>
              <h3 className="text-lg sm:text-xl font-black text-white">ניהול בני משפחה ושותפים מורשים בכספת</h3>
              <p className="text-xs sm:text-sm text-slate-300">
                במסלול Pro כל הפריטים מסתנכרנים אוטומטית לענן וזמינים לבני המשפחה המורשים מכל טלפון ומחשב.
              </p>
            </div>
            {!isPro && (
              <Link href="/pricing" className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-l from-amber-500 to-orange-500 px-5 py-3 text-xs font-black text-slate-950 shrink-0">
                <Crown className="h-4 w-4" /> פתיחת שיתוף משפחתי ב-Pro ←
              </Link>
            )}
          </div>

          {!isPro ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4 space-y-1">
                <div className="text-xs font-extrabold text-white">☁️ סנכרון ענן אוטומטי</div>
                <p className="text-xs text-slate-400">גיבוי מוצפן לענן בזמן אמת ללא תלות במכשיר בודד.</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4 space-y-1">
                <div className="text-xs font-extrabold text-white">👨‍👩‍👧‍👦 גישה לבני משפחה</div>
                <p className="text-xs text-slate-400">שיתוף מיקום דרכונים, מפתחות רזרביים ומסמכי חירום.</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4 space-y-1">
                <div className="text-xs font-extrabold text-white">📦 גיבוי מלא ללא הגבלה</div>
                <p className="text-xs text-slate-400">שמירת פריטים ותמונות ללא מגבלת 10 פריטים וייצוא JSON מלא.</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form onSubmit={handleAddFamilyMember} className="lg:col-span-5 space-y-3 rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
                <div className="text-xs font-extrabold text-white">הוספת בן משפחה / שותף מורשה</div>
                <input value={familyNameInput} onChange={(e) => setFamilyNameInput(e.target.value)} placeholder="שם מלא או אימייל" className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white" required />
                <select value={familyRoleInput} onChange={(e) => setFamilyRoleInput(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white">
                  <option value="בן/בת זוג">בן/בת זוג (גישה מלאה)</option>
                  <option value="בן משפחה">בן משפחה (צפייה וחיפוש)</option>
                  <option value="שותף עסקי">שותף עסקי (אזור משרד)</option>
                </select>
                <button type="submit" className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-extrabold text-white hover:bg-indigo-500">
                  הוסף וסנכרן לענן
                </button>
              </form>
              <div className="lg:col-span-7 space-y-2.5">
                {familyMembers.length === 0 ? (
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-6 text-center text-xs text-slate-400">
                    עדיין לא הוספת בני משפחה לכספת המשותפת.
                  </div>
                ) : (
                  familyMembers.map((fm) => (
                    <div key={fm.id} className="rounded-2xl border border-slate-800 bg-slate-950/80 p-3.5 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-extrabold text-white">{fm.name}</div>
                        <div className="text-[11px] text-slate-400">{fm.role} · נוסף ב-{fm.addedAt}</div>
                      </div>
                      <button type="button" onClick={() => persistAll(items, shares, familyMembers.filter((x) => x.id !== fm.id))} className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      ) : needsPin && !showPinGate ? (
        <div className="rounded-3xl border border-indigo-500/30 bg-slate-900/85 p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-5">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-300">
                <Sparkles className="h-4 w-4" /> סקירת פעולות הלשונית לפני פתיחת נעילה
              </span>
              <h3 className="text-lg sm:text-xl font-black text-white">
                {tab === "hidden" ? "מה ניתן לבצע באזור מיקום נסתר (PIN)?" : "מה ניתן לבצע בכספת הסודות והסיסמאות (AES-256)?"}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                {tab === "hidden"
                  ? "תעד נקודות מסתור דיסקרטיות בבית או במשרד, צלם את המיקום המדויק בכיווץ אוטומטי ושמור אותו מאחורי קוד PIN אישי."
                  : "שמור קודי כספת, סיסמאות רשת, ביטויי שחזור וקודים רגישים בהצפנת AES-256-GCM מקומית בדפדפן."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => { playSensoryCue("click"); setShowPinGate(true); }}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-6 py-3 text-xs sm:text-sm font-black text-white shadow-lg transition shrink-0"
            >
              <KeyRound className="h-4 w-4" />
              <span>{pin ? "הזן PIN והמשך לעבודה" : "הגדר PIN אישי והתחל"}</span>
            </button>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-bold text-slate-300">
              בחר תבנית פעולה מהירה בלחיצת כפתור (תמלא אוטומטית את הטופס מיד לאחר אימות ה-PIN):
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {QUICK_ITEM_PRESETS[tab].map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => applyItemPreset(preset)}
                  className="rounded-2xl border border-slate-800 bg-slate-950/90 hover:border-indigo-500/50 hover:bg-indigo-950/30 p-4 text-right space-y-1.5 transition group"
                >
                  <div className="flex items-center justify-between text-xs font-extrabold text-white group-hover:text-indigo-200">
                    <span>{preset.label}</span>
                    <ArrowLeft className="h-3.5 w-3.5 text-indigo-400" />
                  </div>
                  <div className="text-[11px] text-slate-400">{preset.location}</div>
                </button>
              ))}
            </div>
          </div>

          {globalSearchActive && (
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-center justify-between gap-3">
              <div className="text-xs text-emerald-200">
                נמצאו <strong>{filteredItems.length}</strong> תוצאות לחיפוש ״{search}״ בכספת שלך. פתח PIN כדי לצפות בפריטים המוגנים.
              </div>
              <button type="button" onClick={() => setShowPinGate(true)} className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white">
                פתח לצפייה
              </button>
            </div>
          )}
        </div>
      ) : needsPin && showPinGate ? (
        <div className="mx-auto max-w-md rounded-3xl border border-indigo-500/40 bg-slate-900/95 p-6 text-center space-y-4 shadow-2xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-400">
            <KeyRound className="h-6 w-6" />
          </div>
          {pendingActionLabel && (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-[11px] font-bold text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" /> תבנית מוכנה: {pendingActionLabel}
            </div>
          )}
          <h3 className="text-base font-bold text-white">{pin ? "הזן קוד PIN לפתיחת האזור המוגן" : "הגדר קוד PIN אישי (4–6 ספרות)"}</h3>
          <p className="text-xs text-slate-400">הקוד משמש להצפנת הסודות ב-AES-256 בדפדפן לפני הסנכרון לענן.</p>
          <input
            type="password"
            inputMode="numeric"
            dir="ltr"
            autoFocus
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") handleSetOrUnlockPin(); }}
            placeholder="••••"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-center text-lg tracking-widest text-white"
          />
          {pinError && <div className="text-xs text-rose-400">{pinError}</div>}
          <div className="flex gap-2">
            <button type="button" onClick={() => setShowPinGate(false)} className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-bold text-slate-300 hover:text-white">
              חזרה להסבר
            </button>
            <button type="button" onClick={handleSetOrUnlockPin} className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-500">
              {pin ? "פתח נעילה והמשך" : "שמור PIN ופתח כספת"}
            </button>
          </div>
        </div>
      ) : tab === "shares" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleAddShare} className="lg:col-span-5 rounded-3xl border border-slate-800 bg-slate-900/85 p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="text-sm font-extrabold text-white flex items-center gap-2">
                <Wrench className="h-4 w-4 text-indigo-400" />
                <span>שיתוף חכם לבעל מקצוע / שליח</span>
              </div>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">מוגן תוקף</span>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-slate-400">בחר מטרה מוכנה בלחיצת כפתור (או ערוך ידנית):</div>
              <div className="grid grid-cols-2 gap-1.5">
                {PRO_SHARE_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => applyShareTemplate(tpl.id)}
                    className={`rounded-xl border px-2.5 py-2 text-right text-[11px] font-bold transition ${
                      shareType === tpl.id ? "border-indigo-500/60 bg-indigo-500/15 text-indigo-200" : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            </div>

            <input value={shareTitle} onChange={(e) => setShareTitle(e.target.value)} placeholder="כותרת השיתוף (למשל: קוד כניסה לבניין / מיקום מפתח לטכנאי)" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white" required />
            <textarea value={shareContent} onChange={(e) => setShareContent(e.target.value)} placeholder="הזן קוד אינטרקום, מיקום מפתח רזרבי, קוד Wi-Fi או הנחיות גישה..." rows={3} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white" required />
            <div className="grid grid-cols-2 gap-2">
              <input value={shareTarget} onChange={(e) => setShareTarget(e.target.value)} placeholder="שם בעל המקצוע / שליח" className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white" />
              <select value={shareExpiryHours} onChange={(e) => setShareExpiryHours(Number(e.target.value))} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white">
                <option value={1}>תוקף: שעה אחת</option>
                <option value={24}>תוקף: 24 שעות</option>
                <option value={168}>תוקף: 7 ימים</option>
                <option value={0}>ללא הגבלת זמן</option>
              </select>
            </div>
            <button type="submit" className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-extrabold text-white hover:bg-indigo-500">
              {isPro ? "צור כרטיס שיתוף וסנכרן לענן" : "צור כרטיס שיתוף מקומי"}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {shares.length === 0 ? (
              <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/60">
                <img src="/images/studio/vault-quick-shares-hero.jpg" alt="שיתוף מאובטח לבעלי מקצוע" className="h-52 w-full object-cover opacity-90" />
                <div className="p-6 text-center space-y-1.5">
                  <div className="text-base font-extrabold text-white">אין כרטיסי שיתוף פעילים כרגע</div>
                  <p className="text-xs text-slate-400 max-w-md mx-auto">בחר אחת מהתבניות מימין כדי ליצור כרטיס גישה מסודר לבעל מקצוע, שליח או אורח עם תפוגת זמן והעתקה ל-WhatsApp.</p>
                </div>
              </div>
            ) : (
              shares.map((s) => {
                const isExpired = s.expiresAt ? new Date(s.expiresAt).getTime() < Date.now() : false;
                return (
                  <div key={s.id} className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${isExpired ? "border-rose-500/30 bg-rose-950/15 opacity-75" : "border-slate-800 bg-slate-900/80"}`}>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold text-white">{s.title}</span>
                        <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300">{s.targetPerson}</span>
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${isExpired ? "bg-rose-500/15 text-rose-300 border border-rose-500/30" : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"}`}>
                          <Clock className="h-3 w-3" /> {isExpired ? "פג תוקף" : s.expiryLabel || "פעיל"}
                        </span>
                      </div>
                      <div className="text-xs text-slate-300 leading-relaxed">{s.content}</div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button type="button" onClick={() => copyToClip(s.id, `${s.title}\n${s.content}\n(${s.expiryLabel || "שיתוף מאובטח מבית Tanami360 My-Vault"})`)} className="rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-200 hover:text-white" title="העתק הודעה מוכנה">
                        {copiedId === s.id ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                      </button>
                      <a href={("https://" + "wa.me/?text=") + encodeURIComponent(s.title + "\n" + s.content + "\n" + (s.expiryLabel || ""))} target="_blank" rel="noreferrer" className="rounded-xl bg-emerald-600/20 border border-emerald-500/35 px-3 py-2 text-xs font-extrabold text-emerald-300 hover:bg-emerald-600/30">
                        WhatsApp
                      </a>
                      <button type="button" onClick={() => persistAll(items, shares.filter((x) => x.id !== s.id))} className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20" title="מחק שיתוף">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleAddItem} className="lg:col-span-5 rounded-3xl border border-slate-800 bg-slate-900/85 p-5 space-y-3.5">
            <div className="text-sm font-extrabold text-white flex items-center gap-2">
              <Plus className="h-4 w-4 text-indigo-400" />
              <span>הוספה אל: {tab === "home" ? "בית ומיקומים" : tab === "hidden" ? "מיקום נסתר" : "כספת סודות מוצפנת"}</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {QUICK_ITEM_PRESETS[tab].map((p, idx) => (
                <button key={idx} type="button" onClick={() => applyItemPreset(p)} className="rounded-xl border border-slate-800 bg-slate-950 hover:border-indigo-500/50 px-2.5 py-1.5 text-[11px] font-bold text-slate-300 hover:text-indigo-200 transition">
                  + {p.label}
                </button>
              ))}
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
            <div className="relative">
              <Tag className="h-3.5 w-3.5 text-slate-400 absolute right-3 top-2.5" />
              <input value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} placeholder="תגיות מופרדות בפסיק (למשל: דרכון, חירום, ביטוח)" className="w-full rounded-xl border border-slate-700 bg-slate-950 pr-9 pl-3 py-2 text-xs text-white" />
            </div>
            {tab === "vault" && (
              <input type="password" value={secretValue} onChange={(e) => setSecretValue(e.target.value)} placeholder="ערך סודי / סיסמה / קוד (יוצפן ב-AES-256)" className="w-full rounded-xl border border-indigo-500/40 bg-slate-950 px-3 py-2 text-xs text-white" />
            )}

            <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-3 space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                <span>צילום מהיר / תיעוד חזותי (כיווץ אוטומטי)</span>
                <span className="text-emerald-400">WebP / MP4</span>
              </div>
              <input ref={photoInputRef} type="file" accept="image/*" capture="environment" onChange={handleMediaSelect} className="hidden" />
              <input ref={videoInputRef} type="file" accept="video/*" capture="environment" onChange={handleMediaSelect} className="hidden" />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={mediaBusy}
                  onClick={() => photoInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-sky-500/35 bg-sky-500/15 hover:bg-sky-500/25 py-2 text-xs font-bold text-sky-200 transition"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{mediaBusy ? "מכווץ..." : "צלם / העלה תמונה"}</span>
                </button>
                <button
                  type="button"
                  disabled={mediaBusy}
                  onClick={() => videoInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-500/35 bg-indigo-500/15 hover:bg-indigo-500/25 py-2 text-xs font-bold text-indigo-200 transition"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>צלם סרטון קצר</span>
                </button>
              </div>
              {mediaError && <div className="text-[11px] text-rose-400 font-bold">{mediaError}</div>}
              {mediaAttachment && (
                <div className="relative rounded-xl border border-emerald-500/35 bg-slate-900 p-2 space-y-1.5">
                  <button
                    type="button"
                    onClick={() => setMediaAttachment(null)}
                    className="absolute top-3 left-3 z-10 rounded-lg bg-slate-950/
90 p-1 text-slate-300 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                  {mediaAttachment.kind === "image" ? (
                    <img src={mediaAttachment.dataUrl} alt={mediaAttachment.fileName} className="h-32 w-full rounded-lg object-cover" />
                  ) : (
                    <video src={mediaAttachment.dataUrl} controls className="h-32 w-full rounded-lg object-cover" />
                  )}
                  <div className="flex items-center justify-between text-[11px] text-emerald-300 px-1">
                    <span>{mediaAttachment.fileName}</span>
                    <span dir="ltr">{mediaAttachment.originalSizeKb}KB → {mediaAttachment.compressedSizeKb}KB (מכווץ)</span>
                  </div>
                </div>
              )}
            </div>

            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="הערות נוספות..."
              rows={2}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            />
            <button type="submit" className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-extrabold text-white hover:bg-indigo-500">
              {isPro ? "שמור בכספת וסנכרן לענן" : "שמור בכספת המקומית (חינם)"}
            </button>
          </form>
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap gap-2">
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white"
              >
                <option value="all">כל הקטגוריות</option>
                {MY_VAULT_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.icon} {c.label}</option>
                ))}
              </select>
              {globalSearchActive && (
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/15 px-3 py-1.5 text-xs text-indigo-200 font-bold">
                  מציג תוצאות חיפוש מכל הכספת ({filteredItems.length})
                </span>
              )}
            </div>

            {filteredItems.length === 0 ? (
              <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/60">
                <img
                  src={tab === "vault" ? "/images/studio/crypto-vaults-hero.jpg" : tab === "hidden" ? "/images/studio/tanami360_my_vault.jpg" : "/images/studio/vault-home-locations-hero.jpg"}
                  alt="תמונת כספת Tanami360"
                  className="h-52 w-full object-cover opacity-90"
                />
                <div className="p-6 text-center space-y-1.5">
                  <div className="text-base font-extrabold text-white">אין פריטים להצגה באזור זה עדיין</div>
                  <p className="text-xs text-slate-400">השתמש בתבניות המהירות מימין או צלם תמונה/סרטון קצר כדי לשמור את הפריט הראשון שלך בכספת.</p>
                </div>
              </div>
            ) : (
              filteredItems.map((it) => {
                const catObj = MY_VAULT_CATEGORIES.find((c) => c.id === it.category);
                return (
                  <div key={it.id} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 flex items-start justify-between gap-3">
                    <div className="space-y-2 flex-1">
                      <div className="text-sm font-extrabold text-white flex flex-wrap items-center gap-2">
                        <span>{catObj?.icon || "📦"}</span>
                        <span>{it.name}</span>
                        <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-normal text-slate-300">{catObj?.label}</span>
                      </div>
                      {it.location && <div className="text-xs text-indigo-300 font-semibold">📍 מיקום: {it.location}</div>}
                      {Array.isArray(it.tags) && it.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {it.tags.map((tg, i) => (
                            <span key={i} className="rounded-full bg-indigo-500/15 border border-indigo-500/30 px-2.5 py-0.5 text-[10px] font-bold text-indigo-200">
                              #{tg}
                            </span>
                          ))}
                        </div>
                      )}
                      {it.notes && <div className="text-xs text-slate-400">{it.notes}</div>}
                      {it.media && (
                        <div className="pt-1 max-w-sm">
                          {it.media.kind === "image" ? (
                            <img src={it.media.dataUrl} alt={it.name} className="h-36 w-full rounded-xl border border-slate-700/80 object-cover" />
                          ) : (
                            <video src={it.media.dataUrl} controls className="h-36 w-full rounded-xl border border-slate-700/80 object-cover" />
                          )}
                          <div className="mt-1 inline-flex items-center gap-1 text-[10px] text-slate-400">
                            <ImageIcon className="w-3 h-3 text-emerald-400" />
                            <span>תיעוד מכווץ ({it.media.compressedSizeKb}KB)</span>
                          </div>
                        </div>
                      )}
                      {it.secretValue && (
                        <div className="mt-2 flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-slate-950 px-3 py-1.5 text-xs font-mono text-emerald-300">
                          <span>{revealedIds[it.id] ? revealedIds[it.id] : "••••••••••••••••"}</span>
                          <button type="button" onClick={() => toggleReveal(it)} className="text-xs text-slate-400 hover:text-white">
                            {revealedIds[it.id] ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => persistAll(items.filter((x) => x.id !== it.id), shares)}
                      className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20"
                      title="מחק פריט"
                    >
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
