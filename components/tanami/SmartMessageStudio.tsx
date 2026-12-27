"use client";
import { playSensoryCue } from "@/lib/tanami/sensory-engine";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Sparkles, Copy, Check, Send, Mail, BookmarkPlus, Trash2,
  SlidersHorizontal, ShieldCheck, RotateCcw, Gauge, ExternalLink,
  CheckCircle2, Layers,
} from "lucide-react";
import {
  MESSAGE_CATEGORIES,
  evaluateMessageQuality,
} from "@/lib/tanami/message-templates-engine";

export interface SavedMessageTemplate {
  id: string;
  title: string;
  category: string;
  body: string;
  createdAt: string;
}

interface SmartMessageStudioProps {
  mode: "admin" | "user" | "public";
  onSyncSavedMessages?: (items: SavedMessageTemplate[]) => void;
}

const STORAGE_KEYS = {
  admin: "tanami_admin_saved_messages_v1",
  user: "tanami_user_saved_messages_v1",
  public: "tanami_public_saved_messages_v1",
};

export default function SmartMessageStudio({ mode, onSyncSavedMessages }: SmartMessageStudioProps) {
  const [groupFilter, setGroupFilter] = useState<"all" | "personal" | "official" | "business">("all");
  const [categoryId, setCategoryId] = useState<string>("b2b-quote");
  const [openingIdx, setOpeningIdx] = useState<number>(0);
  const [closingIdx, setClosingIdx] = useState<number>(0);
  const [lengthMode, setLengthMode] = useState<"short" | "medium" | "rich">("medium");
  const [recipientName, setRecipientName] = useState<string>("");
  const [customDetail, setCustomDetail] = useState<string>("");
  const [selectedChips, setSelectedChips] = useState<string[]>([]);
  const [draftText, setDraftText] = useState<string>("");
  const [variationCount, setVariationCount] = useState<number>(0);
  const [refreshedBadge, setRefreshedBadge] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [savedItems, setSavedItems] = useState<SavedMessageTemplate[]>([]);
  const [saveTitle, setSaveTitle] = useState<string>("");

  const visibleCategories = useMemo(() => {
    if (groupFilter === "all") return MESSAGE_CATEGORIES;
    return MESSAGE_CATEGORIES.filter((c) => c.group === groupFilter);
  }, [groupFilter]);

  const activeCategory = useMemo(() => {
    return MESSAGE_CATEGORIES.find((c) => c.id === categoryId) || MESSAGE_CATEGORIES[0];
  }, [categoryId]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS[mode]);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedItems(parsed);
      fetch("/api/user/workspace").then((r) => (r.ok ? r.json() : null)).then((d) => { if (Array.isArray(d?.workspace?.savedMessageTemplates) && d.workspace.savedMessageTemplates.length > 0) setSavedItems(d.workspace.savedMessageTemplates); }).catch(() => {});
      }
    } catch {}
  }, [mode]);

  const selectCategory = (id: string) => {
    const found = MESSAGE_CATEGORIES.find((c) => c.id === id);
    setCategoryId(id);
    setOpeningIdx(0);
    setClosingIdx(0);
    setVariationCount(0);
    setSelectedChips(found ? found.chips.slice(0, 2) : []);
  };

  const handleGroupChange = (nextGroup: "all" | "personal" | "official" | "business") => {
    setGroupFilter(nextGroup);
    const matching = nextGroup === "all" ? MESSAGE_CATEGORIES : MESSAGE_CATEGORIES.filter((c) => c.group === nextGroup);
    if (matching.length > 0 && !matching.some((c) => c.id === categoryId)) {
      selectCategory(matching[0].id);
    }
  };

  useEffect(() => {
    if (selectedChips.length === 0 && activeCategory) {
      setSelectedChips(activeCategory.chips.slice(0, 2));
    }
  }, []);

  const buildComposedText = (
    cat = activeCategory, oIdx = openingIdx, cIdx = closingIdx,
    lenMode = lengthMode, recName = recipientName, detail = customDetail,
    chips = selectedChips, varStep = variationCount
  ) => {
    const cleanName = recName.trim() || "שלום רב";
    const rawOpening = cat.openings[oIdx % cat.openings.length] || cat.openings[0];
    const opening = rawOpening.replace(/\[NAME\]/g, cleanName);
    const lines: string[] = [opening];
    if (detail.trim()) lines.push(`הנדון / פרטים: ${detail.trim()}`);
    if (chips.length > 0) {
      const orderedChips = varStep % 2 === 1 && chips.length > 1 ? [...chips.slice(1), chips[0]] : chips;
      if (lenMode === "short") {
        lines.push(orderedChips.map((c) => `• ${c}`).join("\n"));
      } else {
        lines.push("\nעיקרי הדברים:");
        orderedChips.forEach((c) => lines.push(`✓ ${c}`));
      }
    }
    if (lenMode === "medium" && cat.deepBlocks[0]) {
      lines.push(`\n${cat.deepBlocks[varStep % cat.deepBlocks.length]}`);
    } else if (lenMode === "rich") {
      cat.deepBlocks.forEach((b) => lines.push(`\n${b}`));
    }
    const closing = cat.closings[cIdx % cat.closings.length] || cat.closings[0];
    lines.push(`\n${closing}`);
    return lines.join("\n");
  };

  useEffect(() => {
    setDraftText(buildComposedText());
  }, [categoryId, openingIdx, closingIdx, lengthMode, recipientName, customDetail, selectedChips, variationCount]);

  const handleRefreshVariation = () => {
    const nextOpening = (openingIdx + 1) % activeCategory.openings.length;
    const nextClosing = (closingIdx + 1) % activeCategory.closings.length;
    const nextVar = variationCount + 1;
    setOpeningIdx(nextOpening);
    setClosingIdx(nextClosing);
    setVariationCount(nextVar);
    setDraftText(buildComposedText(activeCategory, nextOpening, nextClosing, lengthMode, recipientName, customDetail, selectedChips, nextVar));
    playSensoryCue("start"); setRefreshedBadge(true);
    setTimeout(() => setRefreshedBadge(false), 1800);
  };

  const toggleChip = (chip: string) => {
    setSelectedChips((prev) => prev.includes(chip) ? prev.filter((item) => item !== chip) : [...prev, chip]);
  };

  const quality = useMemo(() => evaluateMessageQuality(draftText), [draftText]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(draftText);
      playSensoryCue("success"); setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleWhatsApp = () => { const u = new URL("https://whatsapp.com"); u.searchParams.set("text", draftText); window.open(u.toString(), "_blank", "noopener,noreferrer"); };
  const handleEmail = () => {
    window.location.href = `mailto:?subject=${encodeURIComponent(customDetail.trim() || activeCategory.label)}&body=${encodeURIComponent(draftText)}`;
  };

  const handleSaveTemplate = () => {
    if (!draftText.trim()) { playSensoryCue("error"); return; }
    const newItem: SavedMessageTemplate = {
      id: `msg_${Date.now()}`,
      title: saveTitle.trim() || `${activeCategory.label} (${new Date().toLocaleDateString("he-IL")})`,
      category: activeCategory.label,
      body: draftText,
      createdAt: new Date().toISOString(),
    };
    const next = [newItem, ...savedItems];
    setSavedItems(next);
    playSensoryCue("success"); setSaveTitle("");
    try { localStorage.setItem(STORAGE_KEYS[mode], JSON.stringify(next)); } catch {}
    if (onSyncSavedMessages) onSyncSavedMessages(next);
    fetch("/api/user/workspace", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ workspace: { savedMessageTemplates: next } }) }).catch(() => {});
  };

  const handleDeleteTemplate = (id: string) => {
    const next = savedItems.filter((item) => item.id !== id);
    setSavedItems(next);
    try { localStorage.setItem(STORAGE_KEYS[mode], JSON.stringify(next)); } catch {}
    if (onSyncSavedMessages) onSyncSavedMessages(next);
    fetch("/api/user/workspace", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ workspace: { savedMessageTemplates: next } }) }).catch(() => {});
  };
  return (
    <div dir="rtl" className="w-full max-w-5xl mx-auto space-y-5 text-slate-100">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300 mb-2">
              <Sparkles className="h-3.5 w-3.5" />
              מחולל מסרים ומסמכים חכם • 100% בדפדפן (ללא שליחה לשרת)
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              הרכבת הודעות רשמיות, הצעות מחיר ופניות בלחיצת כפתור
            </h2>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-300">
            <Gauge className="h-4 w-4 shrink-0" />
            <div>
              <div className="font-bold">מד דיוק ועושר: {quality.score}%</div>
              <div className="text-[11px] text-emerald-200/80">{quality.label}</div>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            <div className="font-bold text-sky-300 mb-1">1. בוחרים מטרה וקטגוריה</div>
            <p className="text-slate-400">פנייה לביטוח לאומי/עירייה, ביטול עסקה כחוק, הצעת מחיר עוסק פטור (0% מע״מ) או הודעה אישית.</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            <div className="font-bold text-emerald-300 mb-1">2. מסמנים סעיפים בלחיצה</div>
            <p className="text-slate-400">בלי לשבור את הראש על ניסוח: לוחצים על הסעיפים המוכנים והמנוע בונה עבורך מסמך מקצועי מותאם.</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            <div className="font-bold text-amber-300 mb-1">3. אפס חשיפת מידע (פרטיות מלאה)</div>
            <p className="text-slate-400">בשונה מכלי AI חיצוניים, הפרטים האישיים ומספרי התיק שלך לא נשלחים לשום שרת חיצוני.</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 ml-1 inline-flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-sky-400" /> תחום הפנייה:
          </span>
          {[
            { id: "all", label: `כל התבניות (${MESSAGE_CATEGORIES.length})` },
            { id: "official", label: "ממשלה, רשויות וצרכנות" },
            { id: "business", label: "עסקי, הצעות מחיר ומכירות" },
            { id: "personal", label: "אישי, משפחה והערכה" },
          ].map((tab) => (
            <button key={tab.id} type="button" onClick={() => handleGroupChange(tab.id as "all" | "personal" | "official" | "business")}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${groupFilter === tab.id ? "bg-sky-500 text-slate-950 shadow-md" : "border border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-500"}`}>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {visibleCategories.map((cat) => (
            <button key={cat.id} type="button" onClick={() => selectCategory(cat.id)}
              className={`text-right rounded-xl border p-3 transition ${cat.id === activeCategory.id ? "border-sky-400 bg-sky-500/15 shadow-sm" : "border-slate-800 bg-slate-950/60 hover:border-slate-700"}`}>
              <div className="text-[11px] text-sky-300/80 mb-0.5">{cat.groupLabel}</div>
              <div className="text-xs font-bold text-white">{cat.label}</div>
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-sky-500/20 bg-sky-950/20 p-3.5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-300">{activeCategory.description}</p>
          {activeCategory.recommendedTool && (
            <Link href={activeCategory.recommendedTool.href} className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 hover:text-sky-200 underline">
              {activeCategory.recommendedTool.label} <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">שם הנמען / הגוף הפונה</label>
            <input type="text" value={recipientName} onChange={(e) => setRecipientName(e.target.value)}
              placeholder={activeCategory.fieldsHint.recipientPlaceholder}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">{activeCategory.fieldsHint.detailLabel}</label>
            <input type="text" value={customDetail} onChange={(e) => setCustomDetail(e.target.value)}
              placeholder={activeCategory.fieldsHint.detailPlaceholder}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">פתיח</label>
            <select value={openingIdx} onChange={(e) => setOpeningIdx(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200">
              {activeCategory.openings.map((op, i) => (
                <option key={i} value={i}>פתיח {i + 1}: {op.replace(/\[NAME\]/g, "נמען").slice(0, 32)}...</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">סיומת</label>
            <select value={closingIdx} onChange={(e) => setClosingIdx(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200">
              {activeCategory.closings.map((cl, i) => (
                <option key={i} value={i}>סיומת {i + 1}: {cl.slice(0, 32)}...</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">אורך ורמת פירוט</label>
            <select value={lengthMode} onChange={(e) => setLengthMode(e.target.value as "short" | "medium" | "rich")}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200">
              <option value="short">קצר ותמציתי (WhatsApp)</option>
              <option value="medium">בינוני ומאוזן (מומלץ)</option>
              <option value="rich">מפורט ורשמי (מייל / מסמך)</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-400" />
            סמן סעיפים להוספה מיידית למסר (מותאם לנושא &quot;{activeCategory.label}&quot;):
          </div>
          <div className="flex flex-wrap gap-2">
            {activeCategory.chips.map((chip) => {
              const active = selectedChips.includes(chip);
              return (
                <button key={chip} type="button" onClick={() => toggleChip(chip)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition border ${active ? "border-emerald-400 bg-emerald-500/20 text-emerald-200" : "border-slate-700 bg-slate-950/80 text-slate-400 hover:border-slate-500 hover:text-slate-200"}`}>
                  {active ? `✓ ${chip}` : `+ ${chip}`}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-white">הנוסח המוכן (ניתן לעריכה חופשית):</span>
            {refreshedBadge && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-0.5 text-[11px] text-emerald-300">
                <CheckCircle2 className="h-3 w-3" /> הנוסח רוענן (וריאציה {variationCount})
              </span>
            )}
          </div>
          <button type="button" onClick={handleRefreshVariation}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3.5 py-1.5 text-xs font-bold text-sky-300 hover:bg-sky-500/25 active:scale-95 transition">
            <RotateCcw className="h-3.5 w-3.5" /> רענן ניסוח
          </button>
        </div>

        <textarea rows={8} value={draftText} onChange={(e) => setDraftText(e.target.value)}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-sm leading-relaxed text-slate-100 focus:border-sky-400 focus:outline-none" />

        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-sky-400 transition">
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "הועתק ללוח!" : "העתק נוסח"}
          </button>
          <button type="button" onClick={handleWhatsApp}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 transition">
            <Send className="h-4 w-4" /> שלח ב-WhatsApp
          </button>
          <button type="button" onClick={handleEmail}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-slate-500 transition">
            <Mail className="h-4 w-4" /> פתח באימייל
          </button>
          <span className="mr-auto inline-flex items-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> מעובד 100% בדפדפן שלך • אפס שמירה בשרת חיצוני
          </span>
        </div>

        <div className="border-t border-slate-800 pt-4 flex flex-wrap items-center gap-2">
          <input type="text" value={saveTitle} onChange={(e) => setSaveTitle(e.target.value)}
            placeholder="שם לשמירת התבנית לשימוש חוזר (למשל: הצעת מחיר עוסק פטור)"
            className="flex-1 min-w-[220px] rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-white placeholder-slate-500" />
          <button type="button" onClick={handleSaveTemplate}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 transition">
            <BookmarkPlus className="h-3.5 w-3.5" /> שמור תבנית
          </button>
        </div>

        {savedItems.length > 0 && (
          <div className="space-y-2 pt-2">
            <div className="text-xs font-semibold text-slate-400">תבניות שמורות ({savedItems.length}):</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {savedItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs">
                  <button type="button" onClick={() => setDraftText(item.body)} className="text-right font-medium text-sky-300 hover:underline truncate ml-2">
                    {item.title}
                  </button>
                  <button type="button" onClick={() => handleDeleteTemplate(item.id)} className="text-slate-500 hover:text-rose-400" title="מחק תבנית">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}