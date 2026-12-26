"use client";
import React, { useState, useEffect } from "react";
import { Search, ExternalLink, CheckSquare, FileText, Copy, Check, Printer, Landmark, Info } from "lucide-react";
import { RIGHTS_AND_GOV_PROGRAMS, DOC_TEMPLATES } from "@/lib/tanami/rights-and-gov-data";

export function RightsAndGovHub() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("הכל");
  const [docChecks, setDocChecks] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeTplId, setActiveTplId] = useState<string>(DOC_TEMPLATES[0].id);
  const [tplDraft, setTplDraft] = useState<string>(DOC_TEMPLATES[0].body);

  useEffect(() => {
    try {
      setDocChecks(JSON.parse(localStorage.getItem("tanami_admin_rights_docs") || "{}"));
    } catch {}
  }, []);

  const toggleDoc = (key: string) => {
    const next = { ...docChecks, [key]: !docChecks[key] };
    setDocChecks(next);
    localStorage.setItem("tanami_admin_rights_docs", JSON.stringify(next));
    window.dispatchEvent(new Event("tanami:cloud-push"));
  };

  const selectTemplate = (id: string) => {
    setActiveTplId(id);
    const found = DOC_TEMPLATES.find((t) => t.id === id);
    if (found) setTplDraft(found.body);
  };

  const copyDraft = () => {
    navigator.clipboard.writeText(tplDraft);
    setCopiedId(activeTplId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filtered = RIGHTS_AND_GOV_PROGRAMS.filter((p) => {
    const matchCat = category === "הכל" || p.category === category;
    const q = query.trim();
    const matchQ = !q || p.title.includes(q) || p.summary.includes(q) || p.authority.includes(q);
    return matchCat && matchQ;
  });

  const categories = ["הכל", "עסקים ומסים", "ביטוח לאומי", "עבודה ושכר", "דיור ותעודות", "תבניות מסמכים"];
  return (
    <div className="space-y-6">
      <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Landmark className="w-6 h-6 text-sky-400" />
          <div>
            <h2 className="text-lg font-extrabold text-white">מרכז זכויות, רשויות ותבניות מוכנות (ישראל 2026)</h2>
            <p className="text-xs text-slate-400">איתור זכויות, רשימת מסמכים להגשה עצמאית מול משרדי הממשלה ותבניות משפטיות ועסקיות</p>
          </div>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="חיפוש זכות, רשות או מסמך..." className="w-full bg-slate-950 border border-slate-700 rounded-xl pr-9 pl-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500" />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button key={cat} onClick={() => setCategory(cat)} className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${category === cat ? "bg-sky-600 text-white" : "bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700"}`}>
            {cat}
          </button>
        ))}
      </div>

      {category === "תבניות מסמכים" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-2.5">
            {DOC_TEMPLATES.map((t) => (
              <button key={t.id} onClick={() => selectTemplate(t.id)} className={`w-full text-right p-4 rounded-2xl border transition ${activeTplId === t.id ? "bg-sky-950/50 border-sky-500/50 text-white" : "bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700"}`}>
                <div className="text-xs text-amber-400 font-bold mb-1">{t.category}</div>
                <div className="font-bold text-sm">{t.title}</div>
                <p className="text-xs text-slate-400 mt-1">{t.description}</p>
              </button>
            ))}
          </div>
          <div className="lg:col-span-8 bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold text-white flex items-center gap-2"><FileText className="w-4 h-4 text-sky-400" /> עריכת תבנית מוכנה להגשה</span>
              <div className="flex items-center gap-2">
                <button onClick={copyDraft} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold">
                  {copiedId === activeTplId ? <><Check className="w-3.5 h-3.5" /> הועתק</> : <><Copy className="w-3.5 h-3.5" /> העתק טקסט</>}
                </button>
                <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold">
                  <Printer className="w-3.5 h-3.5" /> הדפס / PDF
                </button>
              </div>
            </div>
            <textarea rows={12} value={tplDraft} onChange={(e) => setTplDraft(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 text-sm text-slate-100 leading-relaxed focus:outline-none focus:border-sky-500" />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((prog) => (
            <div key={prog.code} className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 font-bold">{prog.category}</span>
                  <span className="text-xs text-slate-400">{prog.authority}</span>
                </div>
                <h3 className="text-base font-extrabold text-white">{prog.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{prog.summary}</p>
                <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-2">
                  <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5"><CheckSquare className="w-3.5 h-3.5" /> מסמכים נדרשים להגשה (סמן מה מוכן):</div>
                  {prog.docs.map((d, i) => {
                    const key = `${prog.code}_${i}`;
                    return (
                      <label key={key} className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                        <input type="checkbox" checked={Boolean(docChecks[key])} onChange={() => toggleDoc(key)} className="accent-emerald-500" />
                        <span className={docChecks[key] ? "line-through text-slate-500" : ""}>{d}</span>
                      </label>
                    );
                  })}
                </div>
                <ol className="text-xs text-slate-400 space-y-1 list-decimal list-inside">
                  {prog.steps.map((s, i) => <li key={i}>{s}</li>)}
                </ol>
              </div>
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-500 flex items-center gap-1"><Info className="w-3 h-3 shrink-0" /> {prog.legalNote}</span>
                <a href={prog.officialUrl} target="_blank" rel="noopener noreferrer" className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold">
                  לאתר הרשמי <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
