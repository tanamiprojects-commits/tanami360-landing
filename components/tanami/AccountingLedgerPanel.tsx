"use client";
import React, { useState } from "react";
import { Receipt, Plus, Trash2, AlertTriangle, Calendar, ShieldCheck, ExternalLink } from "lucide-react";

export interface LedgerEntry {
  id: string;
  type: "הכנסה" | "הוצאה";
  title: string;
  counterparty: string;
  amount: number;
  date: string;
  docNumber: string;
  allocationNumber?: string;
}

export function AccountingLedgerPanel({
  entries,
  onSaveEntries,
  businessType,
  onChangeBusinessType,
}: {
  entries: LedgerEntry[];
  onSaveEntries: (next: LedgerEntry[]) => void;
  businessType: "עוסק מורשה" | "עוסק פטור" | "חברה בע״מ";
  onChangeBusinessType: (t: "עוסק מורשה" | "עוסק פטור" | "חברה בע״מ") => void;
}) {
  const [type, setType] = useState<"הכנסה" | "הוצאה">("הוצאה");
  const [title, setTitle] = useState("");
  const [counterparty, setCounterparty] = useState("");
  const [amount, setAmount] = useState<number>(0);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [docNumber, setDocNumber] = useState("");
  const [allocationNumber, setAllocationNumber] = useState("");

  const needsAllocation = amount >= 5000 && businessType !== "עוסק פטור";

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || amount <= 0) return;
    const item: LedgerEntry = { id: `L-${Date.now().toString().slice(-6)}`, type, title, counterparty, amount, date, docNumber, allocationNumber: allocationNumber.trim() || undefined };
    onSaveEntries([item, ...entries]);
    setTitle(""); setCounterparty(""); setAmount(0); setDocNumber(""); setAllocationNumber("");
  };

  const totalIncome = entries.filter((x) => x.type === "הכנסה").reduce((s, x) => s + x.amount, 0);
  const totalExpense = entries.filter((x) => x.type === "הוצאה").reduce((s, x) => s + x.amount, 0);

  return (
    <div className="space-y-6">
      <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Receipt className="w-6 h-6 text-emerald-400" />
          <div>
            <h2 className="text-lg font-extrabold text-white">יומן הכנסות, הוצאות ובקרת דיווחים (ישראל 2026)</h2>
            <p className="text-xs text-slate-400">תיעוד מלא לשמירה ל-7 שנים, בקרת מספר הקצאה ומעקב מועדי דיווח</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select value={businessType} onChange={(e) => onChangeBusinessType(e.target.value as "עוסק מורשה" | "עוסק פטור" | "חברה בע״מ")} className="bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs font-bold text-sky-300">
            <option value="עוסק מורשה">מסלול: עוסק מורשה (18% מע״מ)</option>
            <option value="עוסק פטור">מסלול: עוסק פטור (תקרה 122,833 ₪)</option>
            <option value="חברה בע״מ">מסלול: חברה בע״מ</option>
          </select>
          <a href="https://greeninvoice.co.il" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold hover:bg-emerald-600/30">
            הפקת חשבונית מס מוכרת <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5">
          <div className="text-xs text-slate-400">סה״כ הכנסות מתועדות</div>
          <div className="text-2xl font-extrabold text-emerald-400 mt-1">₪{totalIncome.toLocaleString()}</div>
        </div>
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5">
          <div className="text-xs text-slate-400">סה״כ הוצאות מתועדות</div>
          <div className="text-2xl font-extrabold text-amber-400 mt-1">₪{totalExpense.toLocaleString()}</div>
        </div>
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5">
          <div className="text-xs text-slate-400">מועדי חובה קרובים</div>
          <div className="text-xs text-slate-200 mt-1.5 space-y-1">
            <div className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-sky-400" /><span>מע״מ ומקדמות: עד ה-15 לחודש</span></div>
            <div className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-amber-400" /><span>{businessType === "עוסק פטור" ? "הצהרת עוסק פטור: עד 31.1" : "דוח שנתי מס הכנסה: עד 31.3"}</span></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleAdd} className="lg:col-span-4 bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-3.5">
          <h3 className="text-base font-bold text-white">רישום תנועה / מסמך לתיעוד (7 שנים)</h3>
          <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button type="button" onClick={() => setType("הוצאה")} className={`py-2 rounded-lg text-xs font-bold ${type === "הוצאה" ? "bg-amber-600 text-white" : "text-slate-400"}`}>הוצאה / ספק</button>
            <button type="button" onClick={() => setType("הכנסה")} className={`py-2 rounded-lg text-xs font-bold ${type === "הכנסה" ? "bg-emerald-600 text-white" : "text-slate-400"}`}>הכנסה / לקוח</button>
          </div>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="תיאור העסקה / השירות" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm" />
          <input value={counterparty} onChange={(e) => setCounterparty(e.target.value)} placeholder="שם ספק / לקוח" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm" />
          <div className="grid grid-cols-2 gap-2.5">
            <input required type="number" min={1} value={amount || ""} onChange={(e) => setAmount(Number(e.target.value))} placeholder="סכום (₪)" className="bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm" />
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-slate-300" />
          </div>
          <input value={docNumber} onChange={(e) => setDocNumber(e.target.value)} placeholder="מספר חשבונית / אסמכתא" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm" />
          {needsAllocation && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2">
              <div className="flex items-center gap-1.5 text-xs text-amber-300 font-bold"><AlertTriangle className="w-4 h-4" /> רפורמת 2026: נדרש מספר הקצאה</div>
              <input value={allocationNumber} onChange={(e) => setAllocationNumber(e.target.value)} placeholder="הזן מספר הקצאה מרשות המסים" className="w-full bg-slate-950 border border-amber-500/40 rounded-lg px-3 py-1.5 text-xs" />
            </div>
          )}
          <button type="submit" className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm inline-flex items-center justify-center gap-2"><Plus className="w-4 h-4" /> שמור בארכיון המשרד (Auto-Sync)</button>
        </form>

        <div className="lg:col-span-8 space-y-3">
          {entries.length === 0 ? (
            <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-10 text-center text-slate-400 text-sm">אין עדיין תנועות מתועדות. הוסף הכנסה או הוצאה מימין.</div>
          ) : (
            entries.map((item) => (
              <div key={item.id} className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${item.type === "הכנסה" ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"}`}>{item.type}</span>
                    <span className="font-bold text-white text-sm">{item.title}</span>
                    {item.counterparty && <span className="text-xs text-slate-400">• {item.counterparty}</span>}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1">
                    <span>תאריך: {item.date}</span>
                    {item.docNumber && <span>אסמכתא: {item.docNumber}</span>}
                    {item.allocationNumber && <span className="text-sky-300">הקצאה: {item.allocationNumber}</span>}
                    <span className="inline-flex items-center gap-1 text-emerald-400/90"><ShieldCheck className="w-3.5 h-3.5" /> חובת שמירה עד {Number(item.date.slice(0, 4)) + 7}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-extrabold text-white text-sm">₪{item.amount.toLocaleString()}</span>
                  <button onClick={() => onSaveEntries(entries.filter((x) => x.id !== item.id))} className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}