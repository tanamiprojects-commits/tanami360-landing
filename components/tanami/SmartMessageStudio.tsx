"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Copy,
  Check,
  Send,
  Mail,
  BookmarkPlus,
  Trash2,
  SlidersHorizontal,
  ShieldCheck,
  RotateCcw,
  Gauge,
  ExternalLink,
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
  const [categoryId, setCategoryId] = useState<string>("whatsapp-biz");
  const [openingIdx, setOpeningIdx] = useState<number>(0);
  const [closingIdx, setClosingIdx] = useState<number>(0);
  const [lengthMode, setLengthMode] = useState<"short" | "medium" | "long">("medium");
  const [recipientName, setRecipientName] = useState("");
  const [customDetail, setCustomDetail] = useState("");
  const [selectedChips, setSelectedChips] = useState<string[]>([
    "עיבוד 100% בדפדפן באפס סיכון מידע",
    "חיסכון של שעות עבודה ידנית בכל שבוע",
  ]);

  const [draftText, setDraftText] = useState("");
  const [savedList, setSavedList] = useState<SavedMessageTemplate[]>([]);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const visibleCategories = useMemo(
    () =>
      groupFilter === "all"
        ? MESSAGE_CATEGORIES
        : MESSAGE_CATEGORIES.filter((c) => c.group === groupFilter),
    [groupFilter]
  );

  const activeCat = useMemo(
    () => MESSAGE_CATEGORIES.find((c) => c.id === categoryId) || MESSAGE_CATEGORIES[0],
    [categoryId]
  );

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS[mode]);
      if (raw) setSavedList(JSON.parse(raw));
    } catch {}
  }, [mode]);

  const handleSelectCategory = (nextId: string) => {
    setCategoryId(nextId);
    setOpeningIdx(0);
    setClosingIdx(0);
    const found = MESSAGE_CATEGORIES.find((c) => c.id === nextId);
    setSelectedChips(found ? found.chips.slice(0, 2) : []);
  };

  const toggleChip = (chip: string) => {
    setSelectedChips((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]
    );
  };

  const composedMessage = useMemo(() => {
    const rawOpening = activeCat.openings[openingIdx] || activeCat.openings[0] || "";
    const opening = recipientName.trim()
      ? rawOpening.replace(/^(היי|הי|שלום רב|שלום|הי אהובים|לכבוד הלקוח)/, `$1 ${recipientName.trim()}`)
      : rawOpening;

    const closing = activeCat.closings[closingIdx] || activeCat.closings[0] || "";
    const chipsLines =
      selectedChips.length > 0
        ? selectedChips.map((c) => `• ${c}`).join("\n")
        : `• ${activeCat.chips[0]}`;
    const extraLine = customDetail.trim() ? `\nפרטים נוספים: ${customDetail.trim()}` : "";

    if (lengthMode === "short") {
      const shortChip = selectedChips[0] || activeCat.chips[0];
      return `${opening}\n${shortChip}.${extraLine}\n${closing}`;
    }

    if (lengthMode === "long") {
      const deepParagraph = activeCat.deepBlocks.join("\n\n");
      return `${opening}\n\n${deepParagraph}\n\nנקודות עיקריות:\n${chipsLines}${extraLine}\n\n${closing}`;
    }

    return `${opening}\n\n${chipsLines}${extraLine}\n\n${closing}`;
  }, [activeCat, openingIdx, closingIdx, lengthMode, recipientName, customDetail, selectedChips]);

  useEffect(() => {
    setDraftText(composedMessage);
  }, [composedMessage]);

  const quality = useMemo(
    () =>
      evaluateMessageQuality({
        chipsCount: selectedChips.length,
        lengthMode,
        hasRecipient: Boolean(recipientName.trim()),
        hasCustomDetail: Boolean(customDetail.trim()),
        draftLength: draftText.length,
      }),
    [selectedChips.length, lengthMode, recipientName, customDetail, draftText.length]
  );

  const handleCopy = async () => {
    await navigator.clipboard.writeText(draftText);
    setCopied(true);
    setNotice("הטקסט הועתק ללוח ומוכן להדבקה!");
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSaveTemplate = () => {
    if (!draftText.trim()) return;
    const newItem: SavedMessageTemplate = {
      id: `msg_${Date.now()}`,
      title: `${activeCat.label}${recipientName.trim() ? ` — ${recipientName.trim()}` : ""}`,
      category: activeCat.label,
      body: draftText,
      createdAt: new Date().toISOString(),
    };
    const next = [newItem, ...savedList].slice(0, 30);
    setSavedList(next);
    try {
      localStorage.setItem(STORAGE_KEYS[mode], JSON.stringify(next));
    } catch {}
    if (onSyncSavedMessages) onSyncSavedMessages(next);
    setNotice("התבנית נשמרה במאגר האישי שלך לשימוש ועריכה חוזרת!");
  };

  const handleDeleteTemplate = (id: string) => {
    const next = savedList.filter((item) => item.id !== id);
    setSavedList(next);
    try {
      localStorage.setItem(STORAGE_KEYS[mode], JSON.stringify(next));
    } catch {}
    if (onSyncSavedMessages) onSyncSavedMessages(next);
  };

  const whatsappUrl = `https://wa.me{encodeURIComponent(draftText)}`;
  const mailtoUrl = `mailto:?subject=${encodeURIComponent(activeCat.label)}&body=${encodeURIComponent(draftText)}`;

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 sm:p-5 space-y-4 text-right" dir="rtl">
      {/* כותרת ומד דיוק ועושר תוכן בזמן אמת */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2 text-xs font-extrabold text-sky-300">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>מחולל מסרים ותבניות חכם (ללא הקלדה ידנית • 100% מקומי בדפדפן)</span>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950 border border-slate-700 text-xs">
          <Gauge className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-slate-300">דיוק המסר:</span>
          <strong className={quality.score >= 90 ? "text-emerald-400" : quality.score >= 70 ? "text-sky-300" : "text-amber-300"}>
            {quality.score}% ({quality.levelLabel})
          </strong>
        </div>
      </div>

      {/* הסבר דינמי לשיפור דיוק הטקסט */}
      <div className="rounded-xl bg-slate-950/90 border border-slate-800 px-3.5 py-2 text-[11px] sm:text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
        <span>💡 <strong>המלצת דיוק:</strong> {quality.advice}</span>
        <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
          <ShieldCheck className="w-3.5 h-3.5" /> אפס שליחת טקסט לשרת
        </span>
      </div>

      {notice && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-3.5 py-2 text-xs font-bold text-emerald-200">
          {notice}
        </div>
      )}

      {/* סינון ראשי לפי יעד: אישי / ממשלתי ורשמי / עסקי */}
      <div className="grid grid-cols-4 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-[11px] sm:text-xs font-extrabold">
        {[
          { id: "all", label: "כל התבניות (8)" },
          { id: "personal", label: "אישי ומשפחה" },
          { id: "official", label: "ממשלה ורשמי" },
          { id: "business", label: "עסקי ומכירות" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setGroupFilter(tab.id as typeof groupFilter)}
            className={`py-1.5 px-2 rounded-lg transition ${
              groupFilter === tab.id ? "bg-sky-600 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* בחירת תבנית ייעודית */}
      <div className="flex flex-wrap gap-1.5">
        {visibleCategories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleSelectCategory(cat.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${
              categoryId === cat.id
                ? "bg-emerald-600 text-white shadow"
                : "bg-slate-950 text-slate-300 border border-slate-800 hover:border-slate-700"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* תיאור התבנית + קישור לכלי משלים במותג */}
      <div className="rounded-xl bg-slate-950/70 border border-slate-800/80 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-300">{activeCat.description}</span>
        {activeCat.recommendedTool && (
          <Link href={activeCat.recommendedTool.href} className="inline-flex items-center gap-1 text-sky-400 hover:underline font-extrabold shrink-0">
            <span>{activeCat.recommendedTool.label}</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        )}
      </div>

      {/* בחירת פתיח, סיומת ואורך ללא הקלדה */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
        <select
          value={openingIdx}
          onChange={(e) => setOpeningIdx(Number(e.target.value))}
          className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-white"
        >
          {activeCat.openings.map((op, i) => (
            <option key={i} value={i}>פתיח {i + 1}: {op.slice(0, 28)}...</option>
          ))}
        </select>

        <select
          value={closingIdx}
          onChange={(e) => setClosingIdx(Number(e.target.value))}
          className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-white"
        >
          {activeCat.closings.map((cl, i) => (
            <option key={i} value={i}>סיומת {i + 1}: {cl.slice(0, 28)}...</option>
          ))}
        </select>

        <select
          value={lengthMode}
          onChange={(e) => setLengthMode(e.target.value as typeof lengthMode)}
          className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-white"
        >
          <option value="short">אורך: קצר (WhatsApp מהיר)</option>
          <option value="medium">אורך: בינוני (מאוזן)</option>
          <option value="long">אורך: עשיר ומפורט (מייל / פוסט)</option>
        </select>

        <input
          type="text"
          value={recipientName}
          onChange={(e) => setRecipientName(e.target.value)}
          placeholder="שם הנמען (אופציונלי)"
          className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-white"
        />
      </div>

      {/* מאגר ביטויים ומילים לחיצים (Chips) */}
      <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 space-y-2">
        <div className="text-[11px] font-bold text-slate-400 flex items-center gap-1.5">
          <SlidersHorizontal className="w-3.5 h-3.5 text-sky-400" />
          <span>לחץ להוספה או הסרה של מסרים ויתרונות (ללא הקלדה ידנית):</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {activeCat.chips.map((chip) => {
            const active = selectedChips.includes(chip);
            return (
              <button
                key={chip}
                type="button"
                onClick={() => toggleChip(chip)}
                className={`px-2.5 py-1 rounded-full text-xs font-bold border transition ${
                  active
                    ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                {active ? `✓ ${chip}` : `+ ${chip}`}
              </button>
            );
          })}
        </div>
      </div>

      <input
        type="text"
        value={customDetail}
        onChange={(e) => setCustomDetail(e.target.value)}
        placeholder="תוספת אישית קצרה (מספר תיק, סכום, קישור או מועד — אופציונלי)..."
        className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-xs text-white"
      />

      {/* עורך תצוגה מקדימה */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-300">הנוסח המוכן (ניתן לעריכה חופשית לפני שליחה):</span>
          <button
            type="button"
            onClick={() => setDraftText(composedMessage)}
            className="inline-flex items-center gap-1 text-sky-400 hover:underline font-bold"
          >
            <RotateCcw className="w-3 h-3" />
            <span>רענן נוסח</span>
          </button>
        </div>
        <textarea
          rows={6}
          value={draftText}
          onChange={(e) => setDraftText(e.target.value)}
          className="w-full rounded-xl bg-slate-950 border border-slate-700 p-3.5 text-xs sm:text-sm text-slate-100 leading-relaxed focus:border-sky-500 outline-none"
        />
      </div>

      {/* כפתורי שליחה ושמירה */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? "הועתק!" : "העתק טקסט מוכן"}</span>
        </button>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold"
        >
          <Send className="w-3.5 h-3.5" />
          <span>שלח ב-WhatsApp</span>
        </a>

        <a
          href={mailtoUrl}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-extrabold"
        >
          <Mail className="w-3.5 h-3.5" />
          <span>שלח באימייל</span>
        </a>

        <button
          type="button"
          onClick={handleSaveTemplate}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
        >
          <BookmarkPlus className="w-3.5 h-3.5 text-sky-400" />
          <span>שמור לשימוש ועריכה חוזרת</span>
        </button>
      </div>

      {/* תבניות שמורות */}
      {savedList.length > 0 && (
        <div className="pt-3 border-t border-slate-800 space-y-2">
          <div className="text-xs font-extrabold text-slate-300">
            התבניות השמורות שלך ({savedList.length}):
          </div>
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {savedList.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs"
              >
                <button
                  type="button"
                  onClick={() => {
                    setDraftText(item.body);
                    setNotice(`התבנית "${item.title}" נטענה לעריכה!`);
                  }}
                  className="text-right truncate text-sky-300 hover:underline font-bold"
                >
                  {item.title}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteTemplate(item.id)}
                  className="text-rose-400 hover:text-rose-300 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}