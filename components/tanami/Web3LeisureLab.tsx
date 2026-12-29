"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Coins, TrendingUp, TrendingDown, Gauge, Vault, RefreshCw,
  Sparkles, ShieldCheck, Sliders, ArrowUpLeft, Radio
} from "lucide-react";
import { getSavedWeb3Session, type Web3LiveProfile } from "@/lib/tanami/web3-auth-engine";
import { playSensoryCue } from "@/lib/tanami/sensory-engine";

interface CoinChoice {
  id: string;
  symbol: string;
  nameHe: string;
  cgId: string;
  recommendedVault: string;
  vaultTag: string;
  fallbackUsd: number;
  fallbackChange24h: number;
}

const COINS: CoinChoice[] = [
  { id: "btc", symbol: "BTC", nameHe: "ביטקוין", cgId: "bitcoin", recommendedVault: "כספת חיסכון ארוך טווח", vaultTag: "Cold / Savings Vault", fallbackUsd: 94200, fallbackChange24h: 1.8 },
  { id: "eth", symbol: "ETH", nameHe: "את׳ריום", cgId: "ethereum", recommendedVault: "כספת פעילות חכמה", vaultTag: "Smart DeFi Vault", fallbackUsd: 2680, fallbackChange24h: 2.4 },
  { id: "sol", symbol: "SOL", nameHe: "סולאנה", cgId: "solana", recommendedVault: "כספת מהירות ונזילות", vaultTag: "High-Speed Vault", fallbackUsd: 188, fallbackChange24h: 3.1 },
  { id: "bnb", symbol: "BNB", nameHe: "ביננס קוין", cgId: "binancecoin", recommendedVault: "כספת רשתות חכמות", vaultTag: "BSC Multi-Chain Vault", fallbackUsd: 625, fallbackChange24h: 0.9 },
  { id: "pol", symbol: "POL", nameHe: "פוליגון", cgId: "matic-network", recommendedVault: "כספת עמלות אפסיות", vaultTag: "Micro-Fee Vault", fallbackUsd: 0.46, fallbackChange24h: -0.7 },
  { id: "usdc", symbol: "USDC", nameHe: "דולר דיגיטלי", cgId: "usd-coin", recommendedVault: "כספת יציבות והגנה", vaultTag: "Stable Reserve Vault", fallbackUsd: 1.0, fallbackChange24h: 0.0 },
];

export function Web3LeisureLab({ mode = "flow" }: { mode?: "flow" | "vaults" }) {
  const [selectedId, setSelectedId] = useState<string>("eth");
  const [weeklyUsd, setWeeklyUsd] = useState<number>(35);
  const [profile, setProfile] = useState<Web3LiveProfile | null>(null);
  const [prices, setPrices] = useState<Record<string, { usd: number; ils: number; change24h: number }>>({});
  const [usdToIls, setUsdToIls] = useState<number>(3.65);
  const [gasGwei, setGasGwei] = useState<{ eth: number; base: number; poly: number }>({ eth: 14, base: 0.02, poly: 32 });
  const [hubFeeds, setHubFeeds] = useState<Array<{ id: string; title: string; sourceName: string; url?: string }>>([]);
  const [activeConnectorsCount, setActiveConnectorsCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  const loadAllLiveIntelligence = async () => {
    setLoading(true);
    try {
      const cgEndpoint = "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,binancecoin,matic-network,usd-coin&vs_currencies=usd,ils&include_24hr_change=true";
      const res = await fetch(cgEndpoint, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const next: Record<string, { usd: number; ils: number; change24h: number }> = {};
        for (const c of COINS) {
          const item = data?.[c.cgId];
          if (typeof item?.usd === "number") {
            next[c.cgId] = {
              usd: item.usd,
              ils: typeof item.ils === "number" ? item.ils : item.usd * 3.65,
              change24h: typeof item.usd_24h_change === "number" ? item.usd_24h_change : c.fallbackChange24h,
            };
          }
        }
        setPrices(next);
        if (typeof data?.["usd-coin"]?.ils === "number") setUsdToIls(data["usd-coin"].ils);
      }
    } catch {}

    try {
      const getGwei = async (rpc: string) => {
        const r = await fetch(rpc, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_gasPrice", params: [] }),
        });
        const j = await r.json();
        return Number(BigInt(j?.result || "0x0")) / 1e9;
      };
      const [eG, bG, pG] = await Promise.all([
        getGwei("https://eth.llamarpc.com"),
        getGwei("https://mainnet.base.org"),
        getGwei("https://polygon-bor-rpc.publicnode.com"),
      ]);
      setGasGwei({
        eth: eG > 0 ? Number(eG.toFixed(1)) : 14,
        base: bG > 0 ? Number(bG.toFixed(3)) : 0.02,
        poly: pG > 0 ? Number(pG.toFixed(0)) : 32,
      });
    } catch {}

    try {
      const hubRes = await fetch("/api/public/state", { cache: "no-store" });
      if (hubRes.ok) {
        const st = await hubRes.json();
        const hub = st?.liveBrandHub;
        if (hub) {
          const conns = Array.isArray(hub.connectors) ? hub.connectors.filter((c: { enabled?: boolean }) => c.enabled) : [];
          setActiveConnectorsCount(conns.length);
          const items = Array.isArray(hub.feedItems) ? hub.feedItems.slice(0, 3) : [];
          setHubFeeds(items);
        }
      }
    } catch {}

    setLoading(false);
  };

  useEffect(() => {
    setProfile(getSavedWeb3Session());
    loadAllLiveIntelligence();
    const onSess = (e: Event) => {
      const detail = (e as CustomEvent<Web3LiveProfile | null>).detail;
      setProfile(detail ?? getSavedWeb3Session());
    };
    window.addEventListener("tanami:web3-session-changed", onSess);
    return () => window.removeEventListener("tanami:web3-session-changed", onSess);
  }, []);

  const activeCoin = COINS.find((c) => c.id === selectedId) || COINS[1];
  const liveCoin = prices[activeCoin.cgId];
  const unitUsd = liveCoin?.usd ?? activeCoin.fallbackUsd;
  const unitIls = liveCoin?.ils ?? unitUsd * usdToIls;
  const change24h = liveCoin?.change24h ?? activeCoin.fallbackChange24h;
  const isUp = change24h >= 0;

  const userHoldingsForCoin = (profile?.holdings || []).filter((h) => h.symbol.toUpperCase() === activeCoin.symbol);
  const ownedUnits = userHoldingsForCoin.reduce((acc, h) => acc + h.balance, 0);
  const ownedUsd = userHoldingsForCoin.reduce((acc, h) => acc + h.valueUsd, 0);

  const yearlyUsd = weeklyUsd * 52;
  const estAccumulatedUnits = unitUsd > 0 ? yearlyUsd / unitUsd : 0;
  const gasStatus = gasGwei.eth <= 18 ? { label: "חלון עמלות ירוק • אופטימלי לביצוע", color: "text-emerald-300 border-emerald-500/40 bg-emerald-500/10" } : { label: "עומס רשת בינוני • מומלץ Base / Polygon", color: "text-amber-300 border-amber-500/40 bg-amber-500/10" };

  return (
    <section dir="rtl" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-[#091020] to-indigo-950/50 border border-indigo-500/35 p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs font-extrabold">
                <Sparkles className="w-3.5 h-3.5" /> {mode === "flow" ? "מעבדת 60 שניות Web3 • פעולות חכמות בזמן אמת" : "מודיעין שוק אינטראקטיבי ופיזור חכם ל-6 הכספות"}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold">
                <Radio className="w-3 h-3 animate-pulse" /> מסונכרן למרכז ה-API ({activeConnectorsCount} חיבורים פעילים)
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              בחירת מטבע אינטראקטיבית, מד גז חי וסימולטור הקצאה לכספות
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              בחר כל מטבע לקבלת שער חי בדולר ובשקל, בדיקת יתרה אישית בארנק המחובר, וחישוב פיזור מקצועי בין הכספות — באפס עמלות גז.
            </p>
          </div>

          <button
            type="button"
            onClick={() => { playSensoryCue("click"); loadAllLiveIntelligence(); }}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sky-300 text-xs font-extrabold transition shrink-0 self-start"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> רענון נתוני שוק ו-API
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {COINS.map((c) => {
            const selected = c.id === selectedId;
            const held = (profile?.holdings || []).some((h) => h.symbol.toUpperCase() === c.symbol && h.balance > 0);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => { setSelectedId(c.id); playSensoryCue("click"); }}
                className={`relative rounded-2xl p-3 text-right border transition ${
                  selected
                    ? "bg-indigo-600/25 border-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.25)]"
                    : "bg-slate-950/80 border-slate-800 hover:border-slate-700"
                }`}
              >
                {held && (
                  <span className="absolute top-2 left-2 w-2 h-2 rounded-full bg-emerald-400" title="קיים בארנק המחובר שלך" />
                )}
                <div className="text-sm font-black text-white">{c.symbol}</div>
                <div className="text-[11px] text-slate-400 truncate">{c.nameHe}</div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-amber-400" /> שער חי • {activeCoin.nameHe} ({activeCoin.symbol})
              </span>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-extrabold ${isUp ? "bg-emerald-500/15 text-emerald-300" : "bg-rose-500/15 text-rose-300"}`} dir="ltr">
                {isUp ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                {isUp ? "+" : ""}{change24h.toFixed(2)}%
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-2" dir="ltr">
              <div className="text-3xl font-black text-white">
                ${unitUsd.toLocaleString("en-US", { maximumFractionDigits: unitUsd < 2 ? 4 : 2 })}
              </div>
              <div className="text-sm font-bold text-emerald-300">
                ₪{unitIls.toLocaleString("he-IL", { maximumFractionDigits: unitIls < 10 ? 2 : 0 })}
              </div>
            </div>

            <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3 space-y-1">
              <div className="text-[11px] text-slate-400">הפוזיציה שלך בארנק המחובר ({activeCoin.symbol}):</div>
              {profile ? (
                <div className="flex items-center justify-between font-mono text-xs" dir="ltr">
                  <span className="font-extrabold text-white">{ownedUnits.toFixed(4)} {activeCoin.symbol}</span>
                  <span className="font-extrabold text-amber-300">${ownedUsd.toFixed(2)}</span>
                </div>
              ) : (
                <div className="text-xs text-sky-300 font-semibold">חבר ארנק בסרגל העליון לסנכרון יתרה אישית</div>
              )}
            </div>

            <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800/80">
              <span className="text-slate-400">כספת מומלצת לנכס:</span>
              <span className="font-extrabold text-indigo-300">{activeCoin.recommendedVault}</span>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-indigo-400" /> סימולטור צבירה ופיזור ל-60 שניות
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-indigo-500/20 text-indigo-300 font-mono text-xs font-extrabold" dir="ltr">
                ${weeklyUsd}/wk
              </span>
            </div>

            <input
              type="range"
              min={10}
              max={500}
              step={5}
              value={weeklyUsd}
              onChange={(e) => setWeeklyUsd(Number(e.target.value))}
              className="w-full accent-indigo-500 cursor-pointer"
            />

            <div className="rounded-xl bg-indigo-950/35 border border-indigo-500/30 p-3 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-slate-400">צבירה שנתית משוערת ({activeCoin.symbol})</div>
                <div className="text-base font-black text-white font-mono" dir="ltr">
                  {estAccumulatedUnits.toFixed(activeCoin.symbol === "BTC" ? 5 : 3)} {activeCoin.symbol}
                </div>
              </div>
              <div className="text-left" dir="ltr">
                <div className="text-[11px] text-slate-400">שווי שנתי</div>
                <div className="text-sm font-extrabold text-emerald-300">${yearlyUsd.toLocaleString()}</div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-2">
                <div className="text-slate-400">חיסכון 50%</div>
                <div className="font-extrabold text-white font-mono" dir="ltr">${(weeklyUsd * 0.5).toFixed(0)}</div>
              </div>
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-2">
                <div className="text-slate-400">יומיומי 30%</div>
                <div className="font-extrabold text-sky-300 font-mono" dir="ltr">${(weeklyUsd * 0.3).toFixed(0)}</div>
              </div>
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-2">
                <div className="text-slate-400">עתודה 20%</div>
                <div className="font-extrabold text-amber-300 font-mono" dir="ltr">${(weeklyUsd * 0.2).toFixed(0)}</div>
              </div>
            </div>

            <Link
              href="/tools/crypto-vaults"
              onClick={() => playSensoryCue("click")}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold transition"
            >
              <Vault className="w-3.5 h-3.5" /> יישם חלוקה ב-6 הכספות <ArrowUpLeft className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                <Gauge className="w-4 h-4 text-emerald-400" /> מכ״ם עמלות רשת בזמן אמת
              </span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>

            <div className={`rounded-xl border px-3 py-2 text-xs font-extrabold ${gasStatus.color}`}>
              {gasStatus.label}
            </div>

            <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs" dir="ltr">
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-2.5">
                <div className="text-[10px] text-slate-400">Ethereum</div>
                <div className="font-extrabold text-white mt-0.5">{gasGwei.eth} Gwei</div>
              </div>
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-2.5">
                <div className="text-[10px] text-slate-400">Base L2</div>
                <div className="font-extrabold text-emerald-300 mt-0.5">{gasGwei.base} Gwei</div>
              </div>
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-2.5">
                <div className="text-[10px] text-slate-400">Polygon</div>
                <div className="font-extrabold text-sky-300 mt-0.5">{gasGwei.poly} Gwei</div>
              </div>
            </div>

            {hubFeeds.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-slate-800">
                <div className="text-[11px] font-bold text-indigo-300">עדכונים חיים ממרכז ה-API של המותג:</div>
                {hubFeeds.map((f) => (
                  <div key={f.id} className="text-[11px] text-slate-300 truncate">
                    • {f.title} ({f.sourceName})
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}