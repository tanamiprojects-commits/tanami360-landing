"use client";
import React, { useState } from "react";
import { FileText, Plus, Trash2, Printer, CheckCircle2, Building } from "lucide-react";
import { recordToolUsage } from "@/lib/tanami/usage-and-billing";
import { BrandShareSealCard } from "@/components/tanami/BrandShareSealCard";

interface LineItem {
  id: string;
  desc: string;
  qty: number;
  unitPrice: number;
}

export default function BusinessDocumentStudio() {
  const [docType, setDocType] = useState<"quote" | "contract" | "invoice">("quote");
  const [businessName, setBusinessName] = useState("Tanami360 Studio");
  const [businessId, setBusinessId] = useState("עוסק פטור / ח.פ.");
  const [clientName, setClientName] = useState("");
  const [clientId, setClientId] = useState("");
  const [docNumber, setDocNumber] = useState(`DOC-${new Date().getFullYear()}-101`);
  const [includeVat, setIncludeVat] = useState(false);
  const [termsText, setTermsText] = useState("תנאי תשלום: שוטף + 14. כל הזכויות שמורות למזמין עם השלמת התמורה המלאה. תוקף ההצעה 14 ימים.");
  const [items, setItems] = useState<LineItem[]>([
    { id: "1", desc: "אפיון, עיצוב ופיתוח מערכת דיגיטלית מותאמת", qty: 1, unitPrice: 3500 },
  ]);
  const [savedNotice, setSavedNotice] = useState(false);

  const subtotal = items.reduce((sum, it) => sum + it.qty * it.unitPrice, 0);
  const vatAmount = includeVat ? Math.round(subtotal * 0.18) : 0;
  const grandTotal = subtotal + vatAmount;

  const addItem = () => {
    setItems([...items, { id: String(Date.now()), desc: "", qty: 1, unitPrice: 0 }]);
  };

  const updateItem = (id: string, field: keyof LineItem, val: string | number) => {
    setItems(items.map((it) => (it.id === id ? { ...it, [field]: val } : it)));
  };

  const handleExport = () => {
    const label = docType === "quote" ? "הצעת מחיר" : docType === "contract" ? "חוזה התקשרות" : "חשבונית / דרישת תשלום";
    recordToolUsage("business-docs", "מחולל מסמכים עסקיים RTL", `הפקת ${label} עבור ${clientName || "לקוח"}`);
    setSavedNotice(true);
    setTimeout(() => window.print(), 150);
  };

  const titleMap = {
    quote: "הצעת מחיר רשמית",
    contract: "הסכם התקשרות ומתן שירותים",
    invoice: "חשבונית / דרישת תשלום",
  };

  return (
    <div dir="rtl" className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <div className="xl:col-span-6 rounded-3xl bg-slate-900/80 border border-slate-800 p-5 sm:p-6 space-y-4 print:hidden">
        <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
          <FileText className="w-5 h-5 text-amber-400" /> מחולל מסמכים עסקיים RTL
        </h2>

        <div className="grid grid-cols-3 gap-2">
          {(["quote", "contract", "invoice"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setDocType(t)}
              className={`py-2 px-2 rounded-xl text-xs font-extrabold transition ${docType === t ? "bg-amber-500 text-slate-950" : "bg-slate-950 text-slate-300 border border-slate-800"}`}
            >
              {t === "quote" ? "הצעת מחיר" : t === "contract" ? "חוזה שירות" : "חשבונית / דרישה"}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-300 mb-1">שם העסק המנפיק</label>
            <input type="text" value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white" />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">מספר עוסק / ח.פ.</label>
            <input type="text" value={businessId} onChange={(e) => setBusinessId(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white" />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">שם הלקוח / החברה</label>
            <input type="text" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="שם הלקוח" className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white" />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">ח.פ. / ת.ז. לקוח</label>
            <input type="text" value={clientId} onChange={(e) => setClientId(e.target.value)} placeholder="אופציונלי" className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white" />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">מספר מסמך</label>
            <input type="text" value={docNumber} onChange={(e) => setDocNumber(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white" />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300">פירוט שירותים / סעיפים:</span>
            <button type="button" onClick={addItem} className="inline-flex items-center gap-1 text-xs text-sky-400 hover:underline">
              <Plus className="w-3.5 h-3.5" /> הוסף שורה
            </button>
          </div>
          {items.map((it) => (
            <div key={it.id} className="grid grid-cols-12 gap-2 items-center">
              <input type="text" value={it.desc} onChange={(e) => updateItem(it.id, "desc", e.target.value)} placeholder="תיאור השירות" className="col-span-6 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white" />
              <input type="number" min={1} value={it.qty} onChange={(e) => updateItem(it.id, "qty", Number(e.target.value))} className="col-span-2 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white" />
              <input type="number" min={0} value={it.unitPrice} onChange={(e) => updateItem(it.id, "unitPrice", Number(e.target.value))} className="col-span-3 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white" />
              <button type="button" onClick={() => setItems(items.filter((x) => x.id !== it.id))} className="col-span-1 text-slate-500 hover:text-rose-400">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
          <input type="checkbox" checked={includeVat} onChange={(e) => setIncludeVat(e.target.checked)} className="accent-amber-500" />
          <span>הוסף מע״מ 18% (כבוי עבור עוסק פטור)</span>
        </label>

        <div>
          <label className="block text-xs text-slate-300 mb-1">תנאים, הערות וסעיפים משפטיים</label>
          <textarea rows={3} value={termsText} onChange={(e) => setTermsText(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white" />
        </div>

        <button type="button" onClick={handleExport} className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2">
          <Printer className="w-4 h-4" /> הפק ושמור כ-PDF / הדפס
        </button>
        {savedNotice && <p className="text-xs text-emerald-400 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> המסמך תועד בהיסטוריית השימוש האישית.</p>}
        <BrandShareSealCard
          variant="document"
          compact={true}
          title={`${titleMap[docType]} #${docNumber}`}
          subtitle={`הופק עבור ${clientName || "לקוח"} • סה״כ ₪${grandTotal.toLocaleString()}`}
          verificationId={`DOC-${docNumber}`}
          scoreLabel={includeVat ? "כולל מע״מ" : "עוסק פטור"}
          shareUrl="https://tanami360.com"
          shareMessage={`הפקתי ${titleMap[docType]} (#${docNumber}) בסטודיו המסמכים העסקיים של Tanami360 Studio!`}
          onDownloadCertificate={handleExport}
        />
      </div>

      <div className="xl:col-span-6 rounded-3xl bg-white text-slate-900 p-6 sm:p-8 shadow-2xl space-y-5">
        <div className="flex items-start justify-between border-b-2 border-slate-900 pb-4">
          <div>
            <div className="text-xs font-bold text-slate-500 flex items-center gap-1"><Building className="w-3.5 h-3.5" /> {businessName} • {businessId}</div>
            <h1 className="text-2xl font-black text-slate-950 mt-1">{titleMap[docType]}</h1>
          </div>
          <div className="text-left text-xs text-slate-600">
            <div className="font-bold">מספר: {docNumber}</div>
            <div>תאריך: {new Date().toLocaleDateString("he-IL")}</div>
          </div>
        </div>

        <div className="bg-slate-100 rounded-xl p-4 text-xs space-y-1">
          <div className="font-bold text-slate-700">לכבוד: {clientName || "שם הלקוח / החברה"}</div>
          {clientId && <div className="text-slate-600">ח.פ. / ת.ז.: {clientId}</div>}
        </div>

        <table className="w-full text-right text-xs border-collapse">
          <thead>
            <tr className="border-b-2 border-slate-300 text-slate-700">
              <th className="py-2">תיאור השירות / המוצר</th>
              <th className="py-2">כמות</th>
              <th className="py-2">מחיר יחידה</th>
              <th className="py-2">סה״כ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {items.map((it) => (
              <tr key={it.id}>
                <td className="py-2.5 font-semibold">{it.desc || "שירות מקצועי"}</td>
                <td className="py-2.5">{it.qty}</td>
                <td className="py-2.5">₪{it.unitPrice.toLocaleString()}</td>
                <td className="py-2.5 font-bold">₪{(it.qty * it.unitPrice).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="border-t-2 border-slate-900 pt-3 flex flex-col items-end text-xs space-y-1">
          <div>סיכום ביניים: ₪{subtotal.toLocaleString()}</div>
          {includeVat && <div>מע״מ (18%): ₪{vatAmount.toLocaleString()}</div>}
          <div className="text-base font-black text-slate-950">סה״כ לתשלום: ₪{grandTotal.toLocaleString()} {includeVat ? "(כולל מע״מ)" : "(פטור ממע״מ)"}</div>
        </div>

        <div className="border-t border-slate-200 pt-4 text-xs text-slate-700 whitespace-pre-line">
          <div className="font-bold mb-1">תנאים והתחייבויות:</div>
          {termsText}
        </div>

        <div className="grid grid-cols-2 gap-8 pt-8 text-xs text-slate-600">
          <div className="border-t border-slate-400 pt-2">חתימת המנפיק ({businessName})</div>
          <div className="border-t border-slate-400 pt-2">חתימת ואישור הלקוח</div>
        </div>
      </div>
    </div>
  );
}