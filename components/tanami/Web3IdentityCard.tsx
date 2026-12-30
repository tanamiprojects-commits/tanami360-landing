"use client";
import React, { useEffect, useState } from "react";
import { useAppKit } from "@reown/appkit/react";
import Link from "next/link";
import {
  Wallet, ShieldCheck, ExternalLink, Copy, Check, LogOut,
  Smartphone, Layers, Sparkles, Vault, RefreshCw, ChevronDown, X, Coins
} from "lucide-react";
import {
  Web3LiveProfile,
  DiscoveredWalletProvider,
  initWalletDiscovery,
  getSavedWeb3Session,
  connectAndVerifyWeb3Wallet,
  refreshSavedPortfolioOnly,
  clearWeb3Session,
  getMobileWalletDeepLinks,
} from "@/lib/tanami/web3-auth-engine";
import { playSensoryCue } from "@/lib/tanami/sensory-engine";

export function Web3IdentityCard({
  compact = false,
  onVerified,
}: {
  compact?: boolean;
  onVerified?: (profile: Web3LiveProfile) => void;
}) {
  const { open: openAppKit } = useAppKit();
  const [session, setSession] = useState<Web3LiveProfile | null>(null);
  const [providers, setProviders] = useState<DiscoveredWalletProvider[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [currency, setCurrency] = useState<"USD" | "ILS">("USD");
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [isMobileDevice, setIsMobileDevice] = useState(false);

  useEffect(() => {
    if (typeof navigator !== "undefined") {
      setIsMobileDevice(/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent));
    }
    const saved = getSavedWeb3Session();
    setSession(saved);
    if (saved) {
      refreshSavedPortfolioOnly().then((u) => { if (u) setSession(u); });
    }
    const initialProviders = initWalletDiscovery();
    setProviders(initialProviders);

    const t = setTimeout(() => {
      const discovered = initWalletDiscovery();
      setProviders(discovered);
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        if (params.get("autoconnect_wallet") === "1" && !getSavedWeb3Session()) {
          params.delete("autoconnect_wallet");
          const cleanUrl = window.location.pathname + (params.toString() ? "?" + params.toString() : "") + window.location.hash;
          window.history.replaceState({}, "", cleanUrl);
          if (discovered.length > 0 || (window as unknown as { ethereum?: unknown }).ethereum) {
            handleConnect(discovered[0]);
          }
        }
      }
    }, 650);

    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<Web3LiveProfile | null>).detail;
      setSession(detail ?? getSavedWeb3Session());
    };
    window.addEventListener("tanami:web3-session-changed", onChange);
    return () => {
      clearTimeout(t);
      window.removeEventListener("tanami:web3-session-changed", onChange);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleConnect = async (chosen?: DiscoveredWalletProvider) => {
    setBusy(true);
    setErrorMsg(null);
    playSensoryCue("click");
    try {
      const prof = await connectAndVerifyWeb3Wallet(chosen);
      setSession(prof);
      setPickerOpen(false);
      playSensoryCue("success");
      if (onVerified) onVerified(prof);
    } catch (e: unknown) {
      playSensoryCue("error");
      const msg = e instanceof Error ? e.message : "";
      if (msg === "NO_WALLET_PROVIDER") {
        setPickerOpen(true);
        setErrorMsg("לא זוהה תוסף ארנק בדפדפן זה — בחר פתיחה ישירה באפליקציית הארנק בנייד או התקן תוסף ארנק.");
      } else {
        setErrorMsg(msg || "החיבור או החתימה בוטלו בארנק.");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRefreshPortfolio = async () => {
    setRefreshing(true);
    playSensoryCue("click");
    try {
      const updated = await refreshSavedPortfolioOnly();
      if (updated) setSession(updated);
      playSensoryCue("success");
    } finally {
      setRefreshing(false);
    }
  };

  const copyAddr = () => {
    if (!session?.address) return;
    navigator.clipboard.writeText(session.address);
    setCopied(true);
    playSensoryCue("click");
    setTimeout(() => setCopied(false), 1800);
  };

  const formatMoney = (usd: number, ils: number) => {
    if (currency === "ILS") {
      return "₪" + ils.toLocaleString("he-IL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    return "$" + usd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const deepLinks = typeof window !== "undefined" ? getMobileWalletDeepLinks(window.location.href) : [];
  const renderWalletPickerModal = () => {
    if (!pickerOpen) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4" dir="rtl">
        <div className="w-full max-w-md rounded-3xl bg-slate-900 border border-indigo-500/40 p-6 shadow-2xl space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet className="w-5 h-5 text-indigo-400" />
              <h3 className="text-base font-extrabold text-white">בחירת ארנק קריפטו להתחברות</h3>
            </div>
            <button type="button" onClick={() => setPickerOpen(false)} className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-slate-300">
            זיהוי קריפטוגרפי מאובטח (Non-Custodial) — ללא עמלות גז וללא גישה לכספים.
          </p>

          <button
            type="button"
            onClick={() => { setPickerOpen(false); playSensoryCue("click"); openAppKit(); }}
            className="w-full flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-2xl bg-gradient-to-l from-indigo-600 via-blue-600 to-sky-500 hover:from-indigo-500 hover:to-sky-400 text-white text-sm font-black shadow-lg shadow-indigo-500/25 transition"
          >
            <Smartphone className="w-4 h-4" />
            <span>WalletConnect / חיבור אוניברסלי (מובייל + 600 ארנקים)</span>
          </button>

          <div className="space-y-2.5">
            {providers.length > 0 ? (
              providers.map((p) => (
                <button
                  key={p.uuid}
                  type="button"
                  disabled={busy}
                  onClick={() => handleConnect(p)}
                  className="w-full flex items-center justify-between px-4 py-3.5 rounded-2xl bg-slate-950 hover:bg-indigo-950/50 border border-slate-800 hover:border-indigo-500/50 transition text-right"
                >
                  <div className="flex items-center gap-3">
                    {p.icon ? (
                      <img src={p.icon} alt={p.name} className="w-7 h-7 rounded-lg" />
                    ) : (
                      <div className="w-7 h-7 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-300 font-bold text-xs">W3</div>
                    )}
                    <div>
                      <div className="text-sm font-extrabold text-white">{p.name}</div>
                      <div className="text-[11px] text-emerald-400">זוהה בדפדפן • מוכן לחתימה</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-indigo-300">{busy ? "מאמת..." : "התחבר ←"}</span>
                </button>
              ))
            ) : isMobileDevice ? (
              <div className="rounded-2xl bg-indigo-500/15 border border-indigo-400/40 p-4 space-y-3">
                <div className="text-xs font-extrabold text-white">
                  גולש מהטלפון? לחץ לפתיחה והתחברות אוטומטית בתוך אפליקציית MetaMask:
                </div>
                {deepLinks[0] && (
                  <a
                    href={deepLinks[0].url}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-l from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-slate-950 text-xs font-black shadow-lg transition"
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>התחברות ישירה דרך אפליקציית MetaMask</span>
                  </a>
                )}
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  הלחיצה תפתח את האתר בתוך הדפדפן המאובטח של הארנק ותקפיץ אוטומטית בקשת חתימה לחיבור.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-xs text-amber-200">
                לא זוהה תוסף ארנק בדפדפן זה. ניתן להתקין MetaMask / Coinbase Wallet / Trust Wallet או לפתוח ישירות בנייד:
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-slate-800 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400">
              <Smartphone className="w-3.5 h-3.5 text-sky-400" /> חיבור ישיר מאפליקציית ארנק בנייד:
            </div>
            <div className="grid grid-cols-3 gap-2">
              {deepLinks.map((dl) => (
                <a
                  key={dl.id}
                  href={dl.url}
                  
                  rel="noreferrer"
                  className="px-2.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-center text-[11px] font-bold text-slate-200 transition"
                >
                  {dl.name}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (compact) {
    if (session) {
      const totalDisplay = formatMoney(session.totalUsd || 0, session.totalIls || 0);
      return (
        <div className="relative">
          <button
            type="button"
            onClick={() => { setDrawerOpen(!drawerOpen); playSensoryCue("click"); }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border border-emerald-500/40 text-xs font-extrabold transition shadow-sm"
            title={"ארנק מסונכרן: " + session.walletName + " — לחץ לצפייה בשווי התיק בזמן אמת"}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span dir="ltr" className="font-mono">{session.shortAddress}</span>
            <span className="px-1.5 py-0.5 rounded-md bg-slate-950/80 text-amber-300 font-mono text-[11px]" dir="ltr">
              {totalDisplay}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-emerald-300" />
          </button>

          {drawerOpen && (
            <div
              dir="rtl"
              className="absolute left-0 mt-2 w-80 sm:w-96 rounded-3xl bg-slate-900/95 backdrop-blur-xl border border-indigo-500/40 p-5 shadow-2xl z-50 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <div className="text-xs font-extrabold text-indigo-300">{session.walletName} • {session.chainName}</div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span dir="ltr" className="font-mono text-xs text-slate-300">{session.shortAddress}</span>
                    <button type="button" onClick={copyAddr} className="text-slate-400 hover:text-white">
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setCurrency("USD")}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold ${currency === "USD" ? "bg-indigo-600 text-white" : "text-slate-400"}`}
                  >
                    USD $
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrency("ILS")}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold ${currency === "ILS" ? "bg-emerald-600 text-white" : "text-slate-400"}`}
                  >
                    ILS ₪
                  </button>
                </div>
              </div>

              <div className="rounded-2xl bg-gradient-to-l from-indigo-950/70 to-slate-950 border border-indigo-500/30 p-4 flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-slate-400 font-semibold">שווי תיק כולל בזמן אמת (כל הרשתות)</div>
                  <div className="text-2xl font-black text-white tracking-tight mt-0.5" dir="ltr">
                    {totalDisplay}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRefreshPortfolio}
                  disabled={refreshing}
                  className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 transition"
                  title="רענון שווי חי מהבלוקצ׳יין"
                >
                  <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
                </button>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                <div className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5 text-amber-400" /> התפלגות מטבעות בארנק ({session.holdings?.length || 0})
                </div>
                {(session.holdings || []).map((h, idx) => (
                  <div key={idx} className="rounded-xl bg-slate-950/90 border border-slate-800/90 p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <span className="font-extrabold text-white">{h.symbol}</span>
                        <span className="text-[10px] text-slate-400 mr-1.5">({h.chainName})</span>
                      </div>
                      <div className="text-left font-mono" dir="ltr">
                        <div className="font-extrabold text-emerald-300">{formatMoney(h.valueUsd, h.valueIls)}</div>
                        <div className="text-[10px] text-slate-400">{h.balanceFormatted} {h.symbol}</div>
                      </div>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full bg-gradient-to-l from-indigo-500 to-emerald-400" style={{ width: `${Math.max(4, h.sharePercent)}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  href="/tools/crypto-vaults"
                  onClick={() => setDrawerOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold transition"
                >
                  <Vault className="w-3.5 h-3.5" /> 6 הכספות
                </Link>
                <Link
                  href="/dashboard"
                  onClick={() => setDrawerOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition"
                >
                  אזור אישי Web3
                </Link>
              </div>

              <button
                type="button"
                onClick={() => { clearWeb3Session(); setSession(null); setDrawerOpen(false); playSensoryCue("click"); }}
                className="w-full py-1.5 text-[11px] text-rose-400 hover:text-rose-300 font-semibold flex items-center justify-center gap-1"
              >
                <LogOut className="w-3 h-3" /> ניתוק ארנק
              </button>
            </div>
          )}
        </div>
      );
    }

    return (
      <>
        <button
          type="button"
          onClick={() => { setProviders(initWalletDiscovery()); setPickerOpen(true); playSensoryCue("click"); }}
          disabled={busy}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/40 text-xs font-extrabold transition"
          title="חיבור ארנק קריפטו וסנכרון שווי תיק בזמן אמת"
        >
          <Wallet className="w-3.5 h-3.5" />
          <span>{busy ? "מאמת..." : "חיבור ארנק"}</span>
        </button>
        {renderWalletPickerModal()}
      </>
    );
  }
  const totalFullDisplay = session ? formatMoney(session.totalUsd || 0, session.totalIls || 0) : "$0.00";

  return (
    <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-[#0B1222] to-indigo-950/40 border border-indigo-500/30 p-6 sm:p-8 shadow-2xl space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
            <ShieldCheck className="w-3.5 h-3.5" /> זיהוי והרשמה עם ארנק קריפטו (Non-Custodial Web3)
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">
            {session ? `פרופיל Web3 פעיל (${session.walletName})` : "התחברות או הרשמה מהירה למותג עם ארנק קריפטו"}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            חיבור מאובטח ללא צורך במייל או סיסמה, עם סריקת שווי בזמן אמת של כל המטבעות בארנק והתאמה מלאה ל-6 הכספות.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {!session ? (
            <button
              type="button"
              onClick={() => { setProviders(initWalletDiscovery()); setPickerOpen(true); playSensoryCue("click"); }}
              disabled={busy}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-l from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 text-white text-sm font-extrabold shadow-lg transition"
            >
              <Wallet className="w-4 h-4" />
              <span>{busy ? "ממתין לחתימה בארנק..." : "בחירת ארנק והתחברות למותג"}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setCurrency(currency === "USD" ? "ILS" : "USD")}
                className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-extrabold border border-slate-700 transition"
              >
                הצג ב-{currency === "USD" ? "שקלים ₪" : "דולרים $"}
              </button>
              <button
                type="button"
                onClick={handleRefreshPortfolio}
                disabled={refreshing}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-bold border border-slate-700 transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} /> רענון שווי חי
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
        <div className="rounded-2xl bg-amber-500/10 border border-amber-500/35 p-4 text-xs sm:text-sm text-amber-200 font-bold">
          {errorMsg}
        </div>
      )}

      {session && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          <div className="rounded-2xl bg-slate-950/80 border border-emerald-500/30 p-4 space-y-1.5">
            <div className="text-xs text-slate-400">שווי תיק כולל בזמן אמת</div>
            <div className="text-2xl font-black text-emerald-300" dir="ltr">{totalFullDisplay}</div>
            <div className="text-[11px] text-slate-400">{session.holdings?.length || 1} נכסים מזוהים בשרשרת</div>
          </div>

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
            <div className="text-xs text-slate-400 flex items-center gap-1.5"><Layers className="w-3.5 h-3.5 text-sky-400" /> רשת פעילה</div>
            <div className="text-base font-extrabold text-white" dir="ltr">{session.balanceFormatted} {session.nativeSymbol}</div>
            <div className="text-xs text-sky-300 font-semibold">{session.chainName}</div>
          </div>

          <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-4 flex flex-col justify-between gap-2">
            <Link href="/tools/crypto-vaults" className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold transition">
              <Vault className="w-3.5 h-3.5" /> מעבר ל-6 כספות הקריפטו
            </Link>
            <a href={session.explorerUrl}  rel="noreferrer" className="inline-flex items-center justify-center gap-1 text-xs text-slate-300 hover:text-white transition">
              <span>צפייה ב-Block Explorer</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      )}
      {renderWalletPickerModal()}
    </section>
  );
}