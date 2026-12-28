"use client";
import React, { useEffect, useState } from "react";
import { Users, RefreshCw, ShieldCheck, ExternalLink } from "lucide-react";

interface Web3SessionRecord {
  address: string;
  shortAddress: string;
  chainName: string;
  balanceFormatted: string;
  nativeSymbol: string;
  txCount: number;
  trustTier: string;
  verifiedAt: string;
}

export function Web3AdminMonitorCard() {
  const [sessions, setSessions] = useState<Web3SessionRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const loadLiveSessions = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/public/state", { cache: "no-store" });
      const data = await res.json();
      const list = data?.payload?.web3Sessions || data?.web3Sessions || [];
      if (Array.isArray(list)) setSessions(list);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { loadLiveSessions(); }, []);

  return (
    <div className="mt-6 rounded-2xl bg-slate-950/90 border border-indigo-500/30 p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h4 className="text-base font-extrabold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-400" />
            ניטור משתמשי Web3 מחוברים ומאומתים בזמן אמת ({sessions.length})
          </h4>
          <p className="text-xs text-slate-400">
            רשימה מסונכרנת מ-Supabase של ארנקים שביצעו אימות חתימה קריפטוגרפי באתר (ללא חשיפת מפתחות פרטיים).
          </p>
        </div>
        <button
          type="button"
          onClick={loadLiveSessions}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-bold border border-slate-700 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>רענן נתוני ענן</span>
        </button>
      </div>

      {sessions.length === 0 ? (
        <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-4 text-center text-xs text-slate-400">
          טרם נרשמו התחברויות ארנק Web3 בענן. ברגע שמשתמש יתחבר דרך הסרגל העליון או האזור האישי, הנתונים יופיעו כאן אוטומטית.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2.5 px-3">כתובת ארנק</th>
                <th className="py-2.5 px-3">רשת פעילה</th>
                <th className="py-2.5 px-3">יתרה חיה</th>
                <th className="py-2.5 px-3">דרגת אמון</th>
                <th className="py-2.5 px-3">אימות אחרון</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-slate-200">
              {sessions.map((s) => (
                <tr key={s.address} className="hover:bg-slate-900/50">
                  <td className="py-2.5 px-3 font-mono font-bold text-sky-300" dir="ltr">
                    <a href={"https://etherscan.io" + s.address} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                      <span>{s.shortAddress || s.address.slice(0, 10)}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </td>
                  <td className="py-2.5 px-3">{s.chainName}</td>
                  <td className="py-2.5 px-3 font-mono" dir="ltr">{s.balanceFormatted} {s.nativeSymbol}</td>
                  <td className="py-2.5 px-3">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[11px] font-bold">
                      <ShieldCheck className="w-3 h-3" /> {s.trustTier}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-400" dir="ltr">{new Date(s.verifiedAt).toLocaleString("he-IL")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}