"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { History, Trash2, ShieldCheck, FileSignature, FileText, Sparkles, Lock } from "lucide-react";
import { getUsageHistory, type UsageHistoryItem } from "@/lib/tanami/usage-and-billing";

export default function UserActivityAndVaultWidget() {
  const [items, setItems] = useState<UsageHistoryItem[]>([]);

  useEffect(() => {
    const load = () => setItems(getUsageHistory());
    load();
    window.addEventListener("tanami:usage-updated", load);
    return () => window.removeEventListener("tanami:usage-updated", load);
  }, []);

  const clearHistory = () => {
    localStorage.removeItem("tanami_user_usage_history_v1");
    setItems([]);
  };

  return (
    <div className="rounded-3xl bg-slate-900/80 border border-sky-500/25 p-6 space-y-5 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
          <History className="w-5 h-5 text-sky-400" /> היסטוריית שימוש בכלים וכספת מסמכים אישית ({items.length})
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/tools/digital-signature" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-600/20 hover:bg-sky-600/35 text-sky-300 text-xs font-bold">
            <FileSignature className="w-3.5 h-3.5" /> חתימה דיגיטלית
          </Link>
          <Link href="/tools/business-docs" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 text-amber-300 text-xs font-bold">
            <FileText className="w-3.5 h-3.5" /> מחולל מסמכים
          </Link>
          <Link href="/proofcraft" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-300 text-xs font-bold">
            <Lock className="w-3.5 h-3.5" /> כספת AES-256 מוצפנת
          </Link>
          {items.length > 0 && (
            <button type="button" onClick={clearHistory} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-rose-400 text-xs">
              <Trash2 className="w-3.5 h-3.5" /> נקה יומן
            </button>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="text-xs text-slate-400 flex items-center gap-2 py-2">
          <Sparkles className="w-4 h-4 text-sky-400 shrink-0" />
          <span>עדיין לא נרשמו פעולות ביומן. כל עיבוד PDF, חתימה דיגיטלית, הפקת מסמך או עריכת AI שתבצע יופיעו כאן אוטומטית.</span>
        </div>
      ) : (
        <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
          {items.map((it) => (
            <div key={it.id} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-950/75 border border-slate-800 text-xs">
              <div>
                <span className="font-bold text-white">{it.toolTitle}</span>
                <span className="text-slate-300 mr-2">— {it.actionSummary}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-400">
                {typeof it.fileSizeKb === "number" && <span className="text-emerald-400 font-mono">{it.fileSizeKb} KB</span>}
                <span>{new Date(it.timestamp).toLocaleString("he-IL")}</span>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
        <span>כל הקבצים מעובדים 100% בדפדפן (Zero-Server) ואינם נשמרים בשרתים חיצוניים.</span>
      </div>
    </div>
  );
}