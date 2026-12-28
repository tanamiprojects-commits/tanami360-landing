"use client";
import React, { useState, useEffect } from "react";
import { Wallet, Shield, Copy, Check, ExternalLink, LogOut, Sparkles, ArrowUpRight, AlertTriangle } from "lucide-react";
import { DEFAULT_SIX_VAULTS, SUPPORTED_WEB3_CHAINS, type TanamiCryptoVault } from "@/lib/tanami/crypto-vaults-engine";

interface EthereumProvider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
  isMetaMask?: boolean;
  isCoinbaseWallet?: boolean;
  isTrust?: boolean;
}

export default function CryptoVaultsManager({
  vaults = DEFAULT_SIX_VAULTS,
  acceptedTokens = ["USDC", "USDT", "ETH"],
  compact = false,
}: {
  vaults?: TanamiCryptoVault[];
  acceptedTokens?: string[];
  compact?: boolean;
}) {
  const [account, setAccount] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [balanceEth, setBalanceEth] = useState<string>("0.0000");
  const [connecting, setConnecting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [walletError, setWalletError] = useState<string | null>(null);

  const getEth = (): EthereumProvider | null =>
    typeof window !== "undefined" ? ((window as unknown as { ethereum?: EthereumProvider }).ethereum ?? null) : null;

  const refreshWalletState = async (eth: EthereumProvider, addr: string) => {
    try {
      const hexChain = (await eth.request({ method: "eth_chainId" })) as string;
      const numericChain = parseInt(hexChain, 16);
      setChainId(numericChain);
      const hexBal = (await eth.request({ method: "eth_getBalance", params: [addr, "latest"] })) as string;
      const wei = BigInt(hexBal || "0x0");
      const ethVal = Number(wei) / 1e18;
      setBalanceEth(ethVal.toFixed(4));
    } catch {
      // ignore rpc transient errors
    }
  };
  useEffect(() => {
    const eth = getEth();
    if (!eth) return;
    eth.request({ method: "eth_accounts" }).then((accs) => {
      const list = accs as string[];
      if (list && list[0]) {
        setAccount(list[0]);
        refreshWalletState(eth, list[0]);
      }
    }).catch(() => {});
  }, []);

  const connectWallet = async () => {
    setWalletError(null);
    const eth = getEth();
    if (!eth) {
      setWalletError("לא זוהה תוסף ארנק בדפדפן. התקן MetaMask / Coinbase Wallet או התחבר דרך WalletConnect.");
      return;
    }
    setConnecting(true);
    try {
      const accounts = (await eth.request({ method: "eth_requestAccounts" })) as string[];
      if (accounts && accounts[0]) {
        setAccount(accounts[0]);
        await refreshWalletState(eth, accounts[0]);
      }
    } catch {
      setWalletError("החיבור לארנק בוטל על ידי המשתמש.");
    } finally {
      setConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setAccount(null);
    setChainId(null);
    setBalanceEth("0.0000");
    setWalletError(null);
  };

  const copyAddress = (id: string, addr: string) => {
    if (!addr) return;
    navigator.clipboard.writeText(addr);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const activeVaults = vaults.filter((v) => v.enabled);
  const chainInfo = chainId ? SUPPORTED_WEB3_CHAINS[chainId] : null;
  return (
    <div dir="rtl" className="rounded-3xl border border-slate-800 bg-slate-950/90 p-6 text-slate-100 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              מרכז ארנקים ו-6 כספות הקריפטו — Tanami360 Web3
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300 border border-emerald-500/30">
                Non-Custodial
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              חיבור מאובטח ל-MetaMask, WalletConnect, Coinbase Wallet ו-Trust Wallet | מטבעות נתמכים: {acceptedTokens.join(" • ")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!account ? (
            <button
              type="button"
              onClick={connectWallet}
              disabled={connecting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:from-indigo-500 hover:to-violet-500 transition"
            >
              <Sparkles className="h-4 w-4" />
              {connecting ? "מתחבר לארנק..." : "חיבור ארנק (MetaMask / Web3)"}
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-mono text-emerald-300">
                {chainInfo?.name || `Chain #${chainId}`} • {balanceEth} ETH
              </span>
              <span className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono text-slate-200">
                {account.slice(0, 6)}...{account.slice(-4)}
              </span>
              <button
                type="button"
                onClick={disconnectWallet}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20 transition"
              >
                <LogOut className="h-3.5 w-3.5" />
                התנתק
              </button>
            </div>
          )}
        </div>
      </div>

      {walletError && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
          <span>{walletError}</span>
        </div>
      )}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {activeVaults.map((vault) => {
          const chain = SUPPORTED_WEB3_CHAINS[vault.chainId];
          const hasAddr = vault.address && vault.address.startsWith("0x") && vault.address.length > 10;
          return (
            <div key={vault.id} className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-4 hover:border-slate-700 transition">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-bold text-sm text-white">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: vault.color }} />
                    {vault.nameHe}
                  </span>
                  <span className="rounded-lg bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                    {vault.chainName}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-400 leading-relaxed">{vault.descriptionHe}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {vault.tokens.map((t) => (
                    <span key={t} className="rounded-md bg-indigo-500/10 px-2 py-0.5 text-[11px] font-mono text-indigo-300 border border-indigo-500/20">
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-slate-400 truncate max-w-[160px]" dir="ltr">
                  {hasAddr ? `${vault.address.slice(0, 8)}...${vault.address.slice(-6)}` : "ממתין להזנת כתובת ב-Admin"}
                </span>
                {hasAddr && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => copyAddress(vault.id, vault.address)}
                      className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:text-white"
                      title="העתק כתובת כספת"
                    >
                      {copiedId === vault.id ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                    {chain && (
                      <a
                        href={`${chain.explorer}/address/${vault.address}`}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:text-white"
                        title="צפייה ב-Explorer"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {!compact && (
        <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/40 p-4 text-xs text-slate-300">
          <div className="flex items-center gap-2 font-bold text-white mb-2">
            <Shield className="h-4 w-4 text-indigo-400" />
            מדריך חיבור ארנק ותשלום מאובטח (MetaMask / WalletConnect / Coinbase / Trust Wallet)
          </div>
          <ol className="list-decimal list-inside space-y-1 text-slate-400">
            <li>ודא שתוסף הארנק (כגון MetaMask) מותקן בדפדפן או פתח דרך אפליקציית הארנק בנייד.</li>
            <li>לחץ על כפתור <strong>״חיבור ארנק״</strong> למעלה ואשר את החיבור (הרשאת צפייה בכתובת בלבד — ללא גישה למפתח הפרטי).</li>
            <li>בחר רשת נתמכת (Base / Ethereum / Polygon) והעבר רק לכספת היעד המאומתת (Savings / Treasury).</li>
          </ol>
        </div>
      )}
    </div>
  );
}