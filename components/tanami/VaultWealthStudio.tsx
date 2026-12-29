"use client";
import React, { useState, useEffect } from "react";
import {
  Sparkles, ShieldAlert, TrendingUp, BookOpen, Scale, CheckCircle2,
  Sliders, ArrowUpRight, Download, History, ShieldCheck, Info
} from "lucide-react";
import {
  VAULT_SMART_TEMPLATES,
  VAULT_OPERATION_GUIDES,
  simulateVaultProjection,
  loadVaultAuditLedger,
  appendVaultAuditEntry,
  type VaultSmartTemplate,
  type VaultOperationGuide,
  type VaultAuditEntry,
} from "@/lib/tanami/vault-strategy-engine";

export function VaultWealthStudio({
  onApplyTemplateToTransfer,
  activeChainName = "Base Mainnet",
}: {
  onApplyTemplateToTransfer: (params: { vaultId: string; amountUsd: number; preferredToken: "ETH" | "USDC"; templateTitle: string }) => void;
  activeChainName?: string;
}) {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(VAULT_SMART_TEMPLATES[0].id);
  const [principalUsd, setPrincipalUsd] = useState<number>(100);
  const [monthlyAddUsd, setMonthlyAddUsd] = useState<number>(50);
  const [horizonMonths, setHorizonMonths] = useState<number>(24);
  const [riskScore, setRiskScore] = useState<number>(2);
  const [activeGuideId, setActiveGuideId] = useState<VaultOperationGuide["id"]>("savings");
  const [ledger, setLedger] = useState<VaultAuditEntry[]>([]);
  const [appliedBanner, setAppliedBanner] = useState<string | null>(null);

  useEffect(() => {
    setLedger(loadVaultAuditLedger());
  }, []);

  const currentTemplate: VaultSmartTemplate =
    VAULT_SMART_TEMPLATES.find((t) => t.id === selectedTemplateId) || VAULT_SMART_TEMPLATES[0];

  const projection = simulateVaultProjection({
    principalUsd,
    monthlyAddUsd,
    months: horizonMonths,
    riskScore,
  });

  const handleSelectTemplate = (tpl: VaultSmartTemplate) => {
    setSelectedTemplateId(tpl.id);
    setRiskScore(tpl.riskScore);
    setHorizonMonths(tpl.recommendedHorizonMonths);
  };

  const handleExecuteTemplate = (tpl: VaultSmartTemplate) => {
    const primaryToken = tpl.assetMix[0]?.symbol === "USDC" ? "USDC" : "ETH";
    onApplyTemplateToTransfer({
      vaultId: tpl.targetVaultId,
      amountUsd: principalUsd,
      preferredToken: primaryToken,
      templateTitle: tpl.title,
    });
    const updated = appendVaultAuditEntry({
      actionType: "TEMPLATE_APPLIED",
      vaultName: tpl.title,
      amountLabel: `$${principalUsd.toFixed(2)} (${primaryToken})`,
      chainName: activeChainName,
      status: "simulated",
    });
    setLedger(updated);
    setAppliedBanner(`התבנית "${tpl.title}" נטענה לטופס ההעברה המאובטחת למעלה בסכום $${principalUsd}. בדוק את הפרטים ואשר בארנק.`);
  };

  const exportCsv = () => {
    if (ledger.length === 0) return;
    const header = "תאריך,סוג פעולה,כספת/תבנית,סכום,רשת,סטטוס,Hash\n";
    const rows = ledger
      .map((r) => `"${r.timestamp}","${r.actionType}","${r.vaultName}","${r.amountLabel}","${r.chainName}","${r.status}","${r.txHash || "-"}"`)
      .join("\n");
    const blob = new Blob(["\uFEFF" + header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tanami360-vaults-ledger-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const currentGuide = VAULT_OPERATION_GUIDES[activeGuideId];

  return (
    <div dir="rtl" className="space-y-6 pt-2">
      {/* 1. תבניות חמות להשקעה חכמה וחיסכון ארוך טווח */}
      <section className="rounded-3xl border border-indigo-500/30 bg-gradient-to-br from-slate-900 via-[#0B1222] to-indigo-950/30 p-5 sm:p-7 space-y-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 px-3 py-1 text-xs font-extrabold text-amber-300">
              <Sparkles className="w-3.5 h-3.5" /> תבניות חמות להשקעה וחיסכון חכם בלחיצת כפתור
            </span>
            <h3 className="text-lg sm:text-xl font-extrabold text-white mt-2">
              אסטרטגיות מובנות למתחילים ולמקצוענים — מקסימום שליטה, מינימום סיכון
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              בחר תבנית מוכנה או הזז את מחווני הסיכון והסכום למטה כדי לראות בזמן אמת את הרווח הצפוי מול רמת הסיכון.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {VAULT_SMART_TEMPLATES.map((tpl) => {
            const isSelected = tpl.id === selectedTemplateId;
            return (
              <div
                key={tpl.id}
                onClick={() => handleSelectTemplate(tpl)}
                className={`cursor-pointer rounded-2xl border p-5 flex flex-col justify-between space-y-4 transition ${
                  isSelected
                    ? "border-emerald-400/70 bg-slate-900 shadow-lg shadow-emerald-950/30"
                    : "border-slate-800 bg-slate-950/80 hover:border-indigo-500/40"
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-indigo-500/15 border border-indigo-500/30 px-2.5 py-0.5 text-[11px] font-bold text-indigo-300">
                      {tpl.badge}
                    </span>
                    <span className="text-xs font-mono font-extrabold text-amber-300">
                      סיכון {tpl.riskScore}/10
                    </span>
                  </div>
                  <h4 className="text-base font-extrabold text-white">{tpl.title}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{tpl.beginnerSummary}</p>

                  <div className="space-y-1.5 pt-1">
                    {tpl.assetMix.map((m) => (
                      <div key={m.symbol} className="rounded-xl bg-slate-900/90 border border-slate-800 px-3 py-1.5 text-[11px] flex items-center justify-between">
                        <span className="text-slate-300">{m.role}</span>
                        <span className="font-mono font-extrabold text-emerald-300 shrink-0 mr-2">{m.percent}% {m.symbol}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800/80 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">טווח תשואה שנתי משוער:</span>
                    <span className="font-mono font-extrabold text-emerald-300" dir="ltr">
                      {tpl.expectedAnnualYieldMin}% – {tpl.expectedAnnualYieldMax}%
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectTemplate(tpl);
                      handleExecuteTemplate(tpl);
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-gradient-to-l from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 text-white text-xs font-extrabold shadow transition"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                    החל תבנית זו והכן העברה לכספת
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {appliedBanner && (
          <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/40 p-4 text-xs sm:text-sm text-emerald-200 flex items-center gap-2 font-bold">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{appliedBanner}</span>
          </div>
        )}

        {/* 2. מחווני סיכון והשקעה אינטראקטיביים (Sliders) */}
        <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-sky-400" />
              מעבדת סיכון ורווח אינטראקטיבית — הזז את המחוונים ובדוק תרחישים בזמן אמת
            </h4>
            <span className="text-[11px] text-slate-400">תבנית פעילה: {currentTemplate.title}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl bg-slate-900 border border-slate-800 p-3.5 space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-300">השקעה ראשונית ($)</span>
                <span className="font-mono text-emerald-300" dir="ltr">${principalUsd}</span>
              </div>
              <input
                type="range"
                min={10}
                max={10000}
                step={10}
                value={principalUsd}
                onChange={(e) => setPrincipalUsd(Number(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono" dir="ltr">
                <span>$10</span>
                <span>$5,000</span>
                <span>$10,000</span>
              </div>
            </div>

            <div className="rounded-xl bg-slate-900 border border-slate-800 p-3.5 space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-300">הפקדה חודשית קבועה ($)</span>
                <span className="font-mono text-sky-300" dir="ltr">${monthlyAddUsd}/mo</span>
              </div>
              <input
                type="range"
                min={0}
                max={2000}
                step={10}
                value={monthlyAddUsd}
                onChange={(e) => setMonthlyAddUsd(Number(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono" dir="ltr">
                <span>$0</span>
                <span>$1,000</span>
                <span>$2,000</span>
              </div>
            </div>

            <div className="rounded-xl bg-slate-900 border border-slate-800 p-3.5 space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-300">תקופת חיסכון (חודשים)</span>
                <span className="font-mono text-indigo-300">{horizonMonths} חודשים</span>
              </div>
              <input
                type="range"
                min={3}
                max={60}
                step={3}
                value={horizonMonths}
                onChange={(e) => setHorizonMonths(Number(e.target.value))}
                className="w-full accent-indigo-400 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>3 חודשים</span>
                <span>שנתיים</span>
                <span>5 שנים</span>
              </div>
            </div>

            <div className="rounded-xl bg-slate-900 border border-slate-800 p-3.5 space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-300">רמת סיכון נבחרת</span>
                <span className={`font-mono font-extrabold ${riskScore <= 3 ? "text-emerald-300" : riskScore <= 6 ? "text-amber-300" : "text-rose-400"}`}>
                  {riskScore}/10 ({riskScore <= 3 ? "סולידי" : riskScore <= 6 ? "מאוזן" : "אגרסיבי"})
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                step={1}
                value={riskScore}
                onChange={(e) => setRiskScore(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>1 (בטוח)</span>
                <span>5 (מאוזן)</span>
                <span>10 (גבוה)</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3.5">
              <div className="text-[11px] text-emerald-200 flex items-center gap-1"><TrendingUp className="w-3.5 h-3.5" /> שווי תיק משוער בסיום</div>
              <div className="text-lg sm:text-xl font-mono font-extrabold text-emerald-300 mt-1" dir="ltr">${projection.projectedTotalUsd.toFixed(2)}</div>
            </div>
            <div className="rounded-xl bg-sky-500/10 border border-sky-500/30 p-3.5">
              <div className="text-[11px] text-sky-200">רווח מצטבר משוער (ריבית דריבית)</div>
              <div className="text-lg sm:text-xl font-mono font-extrabold text-sky-300 mt-1" dir="ltr">+${projection.estimatedProfitUsd.toFixed(2)}</div>
            </div>
            <div className="rounded-xl bg-indigo-500/10 border border-indigo-500/30 p-3.5">
              <div className="text-[11px] text-indigo-200">קצב תשואה שנתי משוער</div>
              <div className="text-lg sm:text-xl font-mono font-extrabold text-indigo-300 mt-1" dir="ltr">{projection.annualRatePct}% / yr</div>
            </div>
            <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5">
              <div className="text-[11px] text-amber-200 flex items-center gap-1"><ShieldAlert className="w-3.5 h-3.5" /> סיכון תנודתיות מרבי</div>
              <div className="text-lg sm:text-xl font-mono font-extrabold text-amber-300 mt-1" dir="ltr">-{projection.maxDrawdownPct}%</div>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <h3 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-400" />
            מדריך מקצועי ומשפטי מלא לכל פעולה בכספות (מותאם לחסרי ניסיון)
          </h3>
          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300 font-bold">
            <ShieldCheck className="w-3.5 h-3.5" /> Non-Custodial • אפס גישה למפתחות שלך
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {Object.values(VAULT_OPERATION_GUIDES).map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setActiveGuideId(g.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition ${
                activeGuideId === g.id ? "bg-indigo-600 text-white border-indigo-400" : "bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800"
              }`}
            >
              {g.title.split("(")[0].trim()}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-1">
          <div className="rounded-2xl bg-slate-950 border border-slate-800 p-4 space-y-2">
            <div className="text-xs font-extrabold text-sky-300 flex items-center gap-1.5"><Info className="w-4 h-4" /> מה הפעולה עושה ומתי להשתמש בה?</div>
            <p className="text-xs text-slate-200 leading-relaxed">{currentGuide.plainExplanation}</p>
            <p className="text-[11px] text-slate-400 pt-1 border-t border-slate-800/80"><strong>מתי לבצע:</strong> {currentGuide.whenToUse}</p>
          </div>
          <div className="rounded-2xl bg-slate-950 border border-emerald-500/25 p-4 space-y-2">
            <div className="text-xs font-extrabold text-emerald-300 flex items-center gap-1.5"><ShieldCheck className="w-4 h-4" /> כללי זהב לבטיחות מוחלטת</div>
            <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-300">
              {currentGuide.safetyChecklist.map((item, i) => (<li key={i}>{item}</li>))}
            </ul>
          </div>
          <div className="rounded-2xl bg-slate-950 border border-amber-500/25 p-4 space-y-2">
            <div className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5"><Scale className="w-4 h-4" /> היבט משפטי ואחריות משתמש</div>
            <p className="text-xs text-slate-300 leading-relaxed">{currentGuide.legalDisclosure}</p>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-800 bg-slate-900/75 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
            <History className="w-4 h-4 text-emerald-400" />
            יומן פעולות ואירועים בכספות ({ledger.length})
          </h4>
          {ledger.length > 0 && (
            <button type="button" onClick={exportCsv} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700">
              <Download className="w-3.5 h-3.5" /> ייצוא דוח CSV
            </button>
          )}
        </div>
        {ledger.length === 0 ? (
          <p className="text-xs text-slate-400">טרם נרשמו פעולות ביומן. כל העברה אמיתית בשרשרת או החלת תבנית השקעה תתועד כאן אוטומטית עם חותמת זמן.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2 px-3">זמן</th>
                  <th className="py-2 px-3">כספת / תבנית</th>
                  <th className="py-2 px-3">סכום ומטבע</th>
                  <th className="py-2 px-3">רשת</th>
                  <th className="py-2 px-3">סטטוס</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {ledger.slice(0, 10).map((row) => (
                  <tr key={row.id} className="text-slate-200">
                    <td className="py-2 px-3 font-mono text-[11px] text-slate-400">{row.timestamp}</td>
                    <td className="py-2 px-3 font-bold">{row.vaultName}</td>
                    <td className="py-2 px-3 font-mono text-emerald-300" dir="ltr">{row.amountLabel}</td>
                    <td className="py-2 px-3">{row.chainName}</td>
                    <td className="py-2 px-3">{row.status === "confirmed" ? "מאומת בשרשרת" : "תוכנן / הוכן"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}