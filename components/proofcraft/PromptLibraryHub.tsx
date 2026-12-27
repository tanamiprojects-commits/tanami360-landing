"use client";
import React, { useEffect, useState } from "react";
import { CATEGORY_META, PacketCategory } from "@/lib/proofcraft/context-packet-engine";
import { getQuickStarterBlueprints } from "@/lib/proofcraft/unified-growth-engine";
import { BookMarked, Copy, Check, Search, Plus, Trash2, Sparkles, Terminal } from "lucide-react";

interface PromptItem {
  id: string;
  title: string;
  category: string;
  description: string;
  promptText: string;
  isCustom?: boolean;
}

const BUILTIN_PROMPTS: PromptItem[] = [
  {
    id: "pr-debug-ps",
    title: "אבחון שגיאת קוד / בנייה והפקת תיקון מדויק (PowerShell)",
    category: "פיתוח וקוד",
    description: "מנחה את ה-AI לנתח לוג שגיאות ולהחזיר פתרון מלא ללא קיצורים או שבירת קידוד UTF-8.",
    promptText: "נתח את לוג השגיאה והקוד המצורף. אל תנחש ואל תקצר קטעי קוד. זהה את שורש הבעיה, הסבר בקצרה מה גרם לה, וספק פקודת PowerShell נקייה (UTF-8 without BOM) או את הקובץ המלא המתוקן להעתקה ישירה.",
  },
  {
    id: "pr-arch-spec",
    title: "אפיון ארכיטקטורה ומסד נתונים למערכת SaaS מאובטחת",
    category: "אפיון וארכיטקטורה",
    description: "בניית תרשים טבלאות, הרשאות אבטחה (RLS) וזרימת נתונים ללא כפילויות.",
    promptText: "פעל כאדריכל תוכנה בכיר. אפיין עבורי מבנה נתונים מאובטח (Supabase PostgreSQL + RLS), נתיבי API מוגנים מפני XSS ו-Rate Limiting, ותוכנית יישום שלב-אחר-שלב ללא כפילויות נתונים.",
  },
  {
    id: "pr-handoff",
    title: "העברת הקשר הנדסי מלא לפתיחת חלון שיחה חדש",
    category: "הנדסת הקשר",
    description: "שומר על רצף עבודה מדויק כשעוברים לחלון צ'אט חדש בלי לאבד החלטות קודמות.",
    promptText: "קלוט את מלוא ההקשר ההנדסי, מבנה הקבצים וההחלטות שהתקבלו עד כה. המשך ברצף ישירות מהשלב הבא שהוגדר מבלי לבנות מחדש רכיבים שכבר פועלים ומאומתים.",
  },
  {
    id: "pr-b2b-copy",
    title: "כתיבת דף נחיתה ופוסט השקה ממיר בעברית (B2B)",
    category: "שיווק והמרות",
    description: "ניסוח הצעת ערך חדה, הוכחות אמינות וקריאה לפעולה ללא הבטחות שווא.",
    promptText: "כתוב טקסט שיווקי חד, אמין ומקצועי בעברית עבור בעלי עסקים בישראל. הדגש את הבעיה, הפתרון המיידי, יתרונות הפרטיות והחיסכון בזמן, וסיים בקריאה ברורה לפעולה.",
  },
  {
    id: "pr-qa-audit",
    title: "ביקורת איכות, אבטחה ונגישות לפני עלייה לייצור (Pre-Launch QA)",
    category: "בקרת איכות ואבטחה",
    description: "בדיקה מקיפה של תקינות דפים, תגיות SEO, אבטחת מידע וחוויית משתמש.",
    promptText: "בצע ביקורת איכות ואבטחה מחמירה על המערכת: בדוק תקינות ניתובים, כותרות אבטחה (CSP, HSTS), הגנות על טפסים, תאימות לתיקון 13 לחוק הגנת הפרטיות, והצג רשימת תיקונים מדויקת לפי עדיפות.",
  },
];

const CUSTOM_PROMPTS_KEY = "tanami360_custom_prompts_v1";

export default function PromptLibraryHub() {
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState("הכל");
  const [customPrompts, setCustomPrompts] = useState<PromptItem[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newCat, setNewCat] = useState("פיתוח וקוד");
  const [newDesc, setNewDesc] = useState("");
  const [newText, setNewText] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_PROMPTS_KEY);
      if (raw) setCustomPrompts(JSON.parse(raw));
    } catch {}
  }, []);

  // שילוב תבניות מנוע הצמיחה וקטגוריות ההקשר מתוך lib/proofcraft
  const engineCategoryPrompts: PromptItem[] = (Object.keys(CATEGORY_META) as PacketCategory[]).map((key) => ({
    id: `cat-${key}`,
    title: CATEGORY_META[key].labelHe,
    category: "תבניות מנוע ההקשר",
    description: CATEGORY_META[key].fileHeaderHe,
    promptText: CATEGORY_META[key].aiDirectiveHe,
  }));

  const starterBlueprints: PromptItem[] = getQuickStarterBlueprints(true).map((bp) => ({
    id: bp.id,
    title: bp.title,
    category: "תבניות צמיחה ושיווק",
    description: bp.badge,
    promptText: `${bp.title}\n${bp.summary}\nקישור יעד: ${bp.url}`,
  }));

  const allPrompts = [...customPrompts, ...BUILTIN_PROMPTS, ...engineCategoryPrompts, ...starterBlueprints];
  const categories = ["הכל", "פיתוח וקוד", "אפיון וארכיטקטורה", "הנדסת הקשר", "שיווק והמרות", "בקרת איכות ואבטחה", "תבניות מנוע ההקשר", "תבניות צמיחה ושיווק"];

  const filtered = allPrompts.filter((p) => {
    const matchCat = selectedCat === "הכל" || p.category === selectedCat;
    const q = search.trim().toLowerCase();
    const matchQ = !q || p.title.toLowerCase().includes(q) || p.promptText.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2200);
  };

  const handleAddPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newText.trim()) return;
    const item: PromptItem = {
      id: `cust_${Date.now()}`,
      title: newTitle.trim(),
      category: newCat,
      description: newDesc.trim() || "פרומפט מותאם אישית",
      promptText: newText.trim(),
      isCustom: true,
    };
    const next = [item, ...customPrompts];
    setCustomPrompts(next);
    try { localStorage.setItem(CUSTOM_PROMPTS_KEY, JSON.stringify(next)); } catch {}
    setNewTitle("");
    setNewDesc("");
    setNewText("");
    setShowAdd(false);
  };

  const handleDeleteCustom = (id: string) => {
    const next = customPrompts.filter((x) => x.id !== id);
    setCustomPrompts(next);
    try { localStorage.setItem(CUSTOM_PROMPTS_KEY, JSON.stringify(next)); } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30 mb-2">
            <BookMarked className="w-3.5 h-3.5" /> ספריית הפרומפטים והתבניות של ProofCraft & Tanami360
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">ספריית פרומפטים מקצועית להעתקה והרצה מיידית</h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            מאגר מלא הכולל פרומפטים הנדסיים, תבניות מנוע ההקשר (5 קטגוריות), תבניות שיווק וצמיחה, ואפשרות לשמירת פרומפטים אישיים.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(!showAdd)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shrink-0 transition"
        >
          <Plus className="w-4 h-4" />
          <span>{showAdd ? "סגירת טופס הוספה" : "+ הוספת פרומפט אישי לספרייה"}</span>
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAddPrompt} className="rounded-2xl bg-slate-900/95 border border-emerald-500/35 p-5 space-y-4">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" /> שמירת פרומפט חדש בספרייה האישית שלך
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input type="text" required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="כותרת הפרומפט *" className="px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-600 text-sm text-white" />
            <select value={newCat} onChange={(e) => setNewCat(e.target.value)} className="px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-600 text-sm text-white">
              {categories.filter((c) => c !== "הכל").map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input type="text" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="תיאור קצר (אופציונלי)" className="px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-600 text-sm text-white" />
          </div>
          <textarea rows={3} required value={newText} onChange={(e) => setNewText(e.target.value)} placeholder="הדבק כאן את נוסח הפרומפט המלא..." className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-600 text-sm text-white" />
          <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold">
            שמירה בספרייה
          </button>
        </form>
      )}

      {/* חיפוש וסינון קטגוריות */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="חיפוש פרומפט לפי מילת מפתח..."
            className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:border-sky-400 outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${selectedCat === cat ? "bg-sky-600 text-white" : "bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700"}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* כרטיסי הפרומפטים */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((item) => (
          <div key={item.id} className="rounded-2xl bg-slate-900/85 border border-slate-800 p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/25">
                  <Terminal className="w-3 h-3" /> {item.category}
                </span>
                {item.isCustom && (
                  <button type="button" onClick={() => handleDeleteCustom(item.id)} className="text-slate-400 hover:text-rose-400 p-1" aria-label="מחק">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <h3 className="text-base font-extrabold text-white">{item.title}</h3>
              <p className="text-xs text-slate-400">{item.description}</p>
              <pre className="whitespace-pre-wrap text-xs text-slate-200 bg-slate-950 p-3.5 rounded-xl border border-slate-800 font-sans leading-relaxed max-h-40 overflow-y-auto">
                {item.promptText}
              </pre>
            </div>

            <button
              type="button"
              onClick={() => handleCopy(item.id, item.promptText)}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition"
            >
              {copiedId === item.id ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
              <span>{copiedId === item.id ? "הפרומפט הועתק ללוח!" : "העתקת הפרומפט להרצה מיידית"}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}