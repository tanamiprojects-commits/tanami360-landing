"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Wallet, ShieldCheck, ExternalLink, Copy, Check, LogOut, Smartphone, Layers, Sparkles, Vault } from "lucide-react";
import {
  Web3LiveProfile,
  getSavedWeb3Session,
  connectAndVerifyWeb3Wallet,
  clearWeb3Session,
  getMobileWalletDeepLinks,
} from "@/lib/tanami/web3-auth-engine";
import { playSensoryCue } from "@/lib/tanami/sensory-engine";

export function Web3IdentityCard({ compact = false }: { compact?: boolean }) {
  const [session, setSession] = useState<Web3LiveProfile | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showMobileLinks, setShowMobileLinks] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setSession(getSavedWeb3Session());
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<Web3LiveProfile | null>).detail;
      setSession(detail ?? getSavedWeb3Session());
    };
    window.addEventListener("tanami:web3-session-changed", onChange);
    return () => window.removeEventListener("tanami:web3-session-changed", onChange);
  }, []);

  const handleConnect = async () => {
    setBusy(true);
    setErrorMsg(null);
    playSensoryCue("click");
    try {
      const prof = await connectAndVerifyWeb3Wallet();
      setSession(prof);
      setShowMobileLinks(false);
      playSensoryCue("success");
    } catch (e: unknown) {
      playSensoryCue("error");
      const msg = e instanceof Error ? e.message : "";
      if (msg === "NO_WALLET_PROVIDER") {
        setShowMobileLinks(true);
        setErrorMsg("לא זוהה תוסף ארנק בדפדפן זה — בחר פתיחה ישירה באפליקציית הארנק בנייד או התקן MetaMask.");
      } else {
        setErrorMsg(msg || "החיבור או החתימה בוטלו בארנק.");
      }
    } finally {
      setBusy(false);
    }
  };

  const copyAddr = () => {
    if (!session?.address) return;
    navigator.clipboard.writeText(session.address);
    setCopied(true);
    playSensoryCue("click");
    setTimeout(() => setCopied(false), 1800);
  };
  if (compact) {
    if (session) {
      return (
        <Link
          href="/dashboard"
          onClick={() => playSensoryCue("click")}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/35 text-xs font-extrabold transition"
          title={"מחובר עם ארנק " + session.chainName + " — לחץ לאזור האישי"}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span dir="ltr">{session.shortAddress}</span>
        </Link>
      );
    }
    return (
      <button
        type="button"
        onClick={handleConnect}
        disabled={busy}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/35 text-xs font-bold transition"
        title="התחברות מהירה באמצעות ארנק קריפטו (Web3)"
      >
        <Wallet className="w-3.5 h-3.5" />
        <span>{busy ? "מאמת..." : "חיבור ארנק"}</span>
      </button>
    );
  }

  const deepLinks = typeof window !== "undefined" ? getMobileWalletDeepLinks(window.location.href) : [];

  return (
    <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-[#0B1222] to-indigo-950/40 border border-indigo-500/30 p-6 sm:p-8 shadow-2xl space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
            <ShieldCheck className="w-3.5 h-3.5" /> זיהוי בלוקצ׳יין מאובטח (Non-Custodial Web3)
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">
            {session ? "פרופיל Web3 פעיל ומסונכרן לבלוקצ׳יין" : "התחברות מהירה עם ארנק קריפטו — ללא צורך במייל"}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            המערכת מרכיבה עבורך סביבת עבודה ופרופיל חכם ישירות מתוך אימות החתימה הקריפטוגרפית של הארנק שלך, בשמירה מלאה על הפרטיות וללא הרשאת משיכת כספים.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {!session ? (
            <button
              type="button"
              onClick={handleConnect}
              disabled={busy}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-l from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 text-white text-sm font-extrabold shadow-lg transition"
            >
              <Wallet className="w-4 h-4" />
              <span>{busy ? "ממתין לחתימה בארנק..." : "התחבר עם ארנק קריפטו (Web3)"}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleConnect}
                disabled={busy}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-bold border border-slate-700 transition"
              >
                רענון נתוני רשת
              </button>
              <button
                type="button"
                onClick={() => { clearWeb3Session(); setSession(null); playSensoryCue("click"); }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-bold transition"
              >
                <LogOut className="w-3.5 h-3.5" /> ניתוק ארנק
              </button>
            </>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-2xl bg-amber-500/10 border border-amber-500/35 p-4 text-xs sm:text-sm text-amber-200 space-y-3">
          <p className="font-bold">{errorMsg}</p>
          {showMobileLinks && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1 text-xs text-slate-300 font-semibold">
                <Smartphone className="w-4 h-4 text-sky-400" /> חיבור ישיר בנייד:
              </span>
              {deepLinks.map((dl) => (
                <a
                  key={dl.id}
                  href={dl.url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white text-xs font-bold transition"
                >
                  פתח ב-{dl.name}
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {session && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-4 space-y-1.5">
            <div className="text-xs text-slate-400 flex items-center justify-between">
              <span>כתובת מאומתת</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[11px] font-bold">{session.trustTier}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span dir="ltr" className="font-mono text-base font-extrabold text-white">{session.shortAddress}</span>
              <button type="button" onClick={copyAddr} className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300" title="העתק כתובת מלאה">
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-4 space-y-1.5">
            <div className="text-xs text-slate-400 flex items-center gap-1.5"><Layers className="w-3.5 h-3.5 text-sky-400" /> רשת פעילה ויתרה</div>
            <div className="text-base font-extrabold text-white" dir="ltr">{session.balanceFormatted} {session.nativeSymbol}</div>
            <div className="text-xs text-sky-300 font-semibold">{session.chainName}</div>
          </div>

          <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-4 space-y-1.5">
            <div className="text-xs text-slate-400 flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5 text-amber-400" /> פעילות On-Chain חיה</div>
            <div className="text-base font-extrabold text-white">{session.txCount} טרנזקציות</div>
            <div className="text-xs text-slate-400" dir="ltr">Block #{session.blockNumber.toLocaleString()}</div>
          </div>

          <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-4 flex flex-col justify-between gap-2">
            <Link href="/tools/crypto-vaults" className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold transition">
              <Vault className="w-3.5 h-3.5" /> מעבר ל-6 כספות הקריפטו
            </Link>
            <a href={session.explorerUrl} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-1 text-xs text-slate-300 hover:text-white transition">
              <span>צפייה ב-Block Explorer</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      )}
    </section>
  );
}