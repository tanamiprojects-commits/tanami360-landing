"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useAppKit } from "@reown/appkit/react";
import { useAccount } from "wagmi";
import {
  Wallet, Shield, Copy, Check, ExternalLink, LogOut, Sparkles,
  AlertTriangle, Send, ArrowDownLeft, Repeat, PieChart, Layers, CheckCircle2, RefreshCw
} from "lucide-react";
import { DEFAULT_SIX_VAULTS, SUPPORTED_WEB3_CHAINS, type TanamiCryptoVault } from "@/lib/tanami/crypto-vaults-engine";
import { TANAMI_BRAND } from "@/lib/tanami/brand-config";
import { Web3IdentityCard } from "@/components/tanami/Web3IdentityCard";
import { getSavedWeb3Session, refreshSavedPortfolioOnly, type Web3LiveProfile } from "@/lib/tanami/web3-auth-engine";
import { VaultWealthStudio } from "@/components/tanami/VaultWealthStudio";
import { appendVaultAuditEntry } from "@/lib/tanami/vault-strategy-engine";

interface EthereumProvider {
  isMetaMask?: boolean;
  isCoinbaseWallet?: boolean;
  isTrust?: boolean;
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
}

type VaultActionTab = "send" | "receive" | "bridge" | "allocator";

interface VaultLiveBalance {
  eth: string;
  usdc: string;
  usdt: string;
  loaded: boolean;
  totalUsd?: number;}

const ERC20_CONTRACTS: Record<number, { USDC?: string; USDT?: string; decimals?: number }> = {
  1: {
    USDC: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    USDT: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
    decimals: 6,
  },
  8453: {
    USDC: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    USDT: "0xfde4C96c8593536E31F229EA8f37b2ADa2699bb2",
    decimals: 6,
  },
  137: {
    USDC: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
    USDT: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F",
    decimals: 6,
  },
  42161: {
    USDC: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
    USDT: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
    decimals: 6,
  },
  10: {
    USDC: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85",
    USDT: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58",
    decimals: 6,
  },
};

function resolveOptimalChainForToken(currentChainId: number | null, vaultChainId: number | undefined, token: "ETH" | "USDC" | "USDT"): number {
  const validMainnets = [8453, 1, 137, 42161, 10];
  if (token === "ETH") {
    if (currentChainId && validMainnets.includes(currentChainId)) return currentChainId;
    if (vaultChainId && validMainnets.includes(vaultChainId)) return vaultChainId;
    return 8453;
  }
  if (currentChainId && ERC20_CONTRACTS[currentChainId]?.[token]) return currentChainId;
  if (vaultChainId && ERC20_CONTRACTS[vaultChainId]?.[token]) return vaultChainId;
  return 8453;
}

async function rpcCall(rpcUrl: string, method: string, params: unknown[]): Promise<string> {
  const res = await fetch(rpcUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  const json = await res.json();
  return typeof json?.result === "string" ? json.result : "0x0";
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
  const { open: openAppKit } = useAppKit();
  const { address: wagmiAddress, connector: wagmiConnector } = useAccount();
  const [account, setAccount] = useState<string | null>(null);
  const [walletLabel, setWalletLabel] = useState<string>("Web3 Wallet");
  const [chainId, setChainId] = useState<number | null>(null);
  const [web3Prof, setWeb3Prof] = useState<Web3LiveProfile | null>(null);
  const [balances, setBalances] = useState<{ ETH: string; USDC: string; USDT: string }>({
    ETH: "0.0000",
    USDC: "0.00",
    USDT: "0.00",
  });
  const [vaultBalances, setVaultBalances] = useState<Record<string, VaultLiveBalance>>({});
  const [loadingVaultsOnChain, setLoadingVaultsOnChain] = useState(false);
  const [loadingBalances, setLoadingBalances] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [walletError, setWalletError] = useState<string | null>(null);

  const [actionTab, setActionTab] = useState<VaultActionTab>("send");
  const [selectedVaultId, setSelectedVaultId] = useState<string>(vaults[0]?.id || "savings");
  const [sendAmount, setSendAmount] = useState<string>("10");
  const [sendToken, setSendToken] = useState<"ETH" | "USDC" | "USDT">("USDC");
  const [customRecipient, setCustomRecipient] = useState<string>("");
  const [sendingTx, setSendingTx] = useState(false);
  const [lastTxHash, setLastTxHash] = useState<string | null>(null);
  const [allocTotal, setAllocTotal] = useState<string>("1.0");
  const actionBoxRef = useRef<HTMLDivElement | null>(null);

    const [userVaultAddresses, setUserVaultAddresses] = useState<Record<string, string>>({});
  const [editingVaultId, setEditingVaultId] = useState<string | null>(null);
  const [editingVaultInput, setEditingVaultInput] = useState("");
  const [vaultAddrError, setVaultAddrError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("tanami_user_custom_vaults_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") setUserVaultAddresses(parsed);
      }
    } catch {}
  }, []);

  const saveUserVaultAddress = (vaultId: string, rawAddr: string) => {
    const trimmed = rawAddr.trim();
    if (trimmed && !/^0x[a-fA-F0-9]{40}$/.test(trimmed)) {
      setVaultAddrError("כתובת ארנק לא תקינה — יש להזין כתובת EVM תקינה המתחילה ב-0x (42 תווים).");
      return;
    }
    setVaultAddrError(null);
    const next = { ...userVaultAddresses };
    if (trimmed) {
      next[vaultId] = trimmed;
    } else {
      delete next[vaultId];
    }
    setUserVaultAddresses(next);
    try {
      localStorage.setItem("tanami_user_custom_vaults_v1", JSON.stringify(next));
    } catch {}
    setEditingVaultId(null);
    setEditingVaultInput("");
  };

  const resolveVaultEffectiveAddress = useCallback((vault: { id: string; address?: string }) => {
    const custom = userVaultAddresses[vault.id];
    if (custom && /^0x[a-fA-F0-9]{40}$/.test(custom)) return custom;
    if (account && /^0x[a-fA-F0-9]{40}$/.test(account)) return account;
    return "";
  }, [userVaultAddresses, account]);

  const fetchAllVaultBalancesOnChain = useCallback(async () => {
    setLoadingVaultsOnChain(true);
    try {
      let ethPriceUsd = 2650;
      let polPriceUsd = 0.45;
      try {
        const pRes = await fetch("/api/crypto-prices", { cache: "no-store" });
        if (pRes.ok) {
          const pData = await pRes.json();
          if (typeof pData?.prices?.ethereum?.usd === "number" && pData.prices.ethereum.usd > 0) {
            ethPriceUsd = pData.prices.ethereum.usd;
          }
          if (typeof pData?.prices?.["matic-network"]?.usd === "number" && pData.prices["matic-network"].usd > 0) {
            polPriceUsd = pData.prices["matic-network"].usd;
          }
        }
      } catch {}

      const nextMap: Record<string, VaultLiveBalance> = {};
      await Promise.all(
        vaults.map(async (v) => {
          const targetAddr = resolveVaultEffectiveAddress(v);
          const chain = SUPPORTED_WEB3_CHAINS[v.chainId];
          if (!chain || !targetAddr || !targetAddr.startsWith("0x")) {
            nextMap[v.id] = { eth: "0.0000", usdc: "0.00", usdt: "0.00", totalUsd: 0, loaded: false };
            return;
          }
          try {
            const res = await fetch(chain.rpcUrl, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_getBalance", params: [targetAddr, "latest"] }),
            });
            const data = await res.json();
            const wei = BigInt(data?.result || "0x0");
            const nativeNum = Number(wei) / 1e18;
            const unitUsd = chain.symbol === "POL" ? polPriceUsd : ethPriceUsd;
            nextMap[v.id] = {
              eth: nativeNum.toFixed(4),
              usdc: "0.00", usdt: "0.00", totalUsd: nativeNum * unitUsd, loaded: true,
            };
          } catch {
            nextMap[v.id] = { eth: "0.0000", usdc: "0.00", usdt: "0.00", totalUsd: 0, loaded: false };
          }
        })
      );
      setVaultBalances(nextMap);
    } finally {
      setLoadingVaultsOnChain(false);
    }
  }, [vaults, resolveVaultEffectiveAddress]);

  useEffect(() => {
    fetchAllVaultBalancesOnChain();
  }, [fetchAllVaultBalancesOnChain]);
  const getEth = (): EthereumProvider | null =>
    typeof window !== "undefined" ? ((window as unknown as { ethereum?: EthereumProvider }).ethereum ?? null) : null;

  const detectWalletProviderName = (eth: EthereumProvider) => {
    if (eth.isMetaMask) return "MetaMask";
    if (eth.isCoinbaseWallet) return "Coinbase Wallet";
    if (eth.isTrust) return "Trust Wallet";
    return "Web3 Wallet";
  };

  const readErc20Balance = async (eth: EthereumProvider, tokenAddr: string | undefined, ownerAddr: string): Promise<string> => {
    if (!tokenAddr) return "0.00";
    try {
      const paddedOwner = ownerAddr.toLowerCase().replace(/^0x/, "").padStart(64, "0");
      const data = `0x70a08231${paddedOwner}`;
      const rawHex = (await eth.request({
        method: "eth_call",
        params: [{ to: tokenAddr, data }, "latest"],
      })) as string;
      const val = Number(BigInt(rawHex || "0x0")) / 1e6;
      return val.toFixed(2);
    } catch {
      return "0.00";
    }
  };

  const refreshWalletState = useCallback(async (eth: EthereumProvider, addr: string) => {
    setLoadingBalances(true);
    try {
      setWalletLabel(detectWalletProviderName(eth));
      const hexChain = (await eth.request({ method: "eth_chainId" })) as string;
      const currentChain = parseInt(hexChain, 16);
      setChainId(currentChain);

      const hexBal = (await eth.request({ method: "eth_getBalance", params: [addr, "latest"] })) as string;
      const ethVal = (Number(BigInt(hexBal || "0x0")) / 1e18).toFixed(4);

      const contracts = ERC20_CONTRACTS[currentChain] || {};
      const [usdcVal, usdtVal] = await Promise.all([
        readErc20Balance(eth, contracts.USDC, addr),
        readErc20Balance(eth, contracts.USDT, addr),
      ]);

      setBalances({ ETH: ethVal, USDC: usdcVal, USDT: usdtVal });
    } catch {
    } finally {
      setLoadingBalances(false);
    }
  }, []);

  useEffect(() => {
    if (wagmiAddress) {
      setAccount(wagmiAddress);
    if (wagmiConnector?.name) setWalletLabel(wagmiConnector.name);
    if (typeof wagmiConnector?.getProvider === "function") {
      wagmiConnector.getProvider().then((prov) => {
        const ethProv = prov as EthereumProvider | undefined;
        if (ethProv?.request) refreshWalletState(ethProv, wagmiAddress);
      }).catch(() => {});
    }
    return;
  }
  const eth = getEth();
  if (!eth) return;
  eth.request({ method: "eth_accounts" }).then((accs) => {
    const list = accs as string[];
    if (list && list[0]) {
      setAccount(list[0]);
      refreshWalletState(eth, list[0]);
    }
  }).catch(() => {});
}, [wagmiAddress, wagmiConnector, refreshWalletState]);

  const connectWallet = async (preferredName?: string) => {
    setWalletError(null);
    const eth = getEth();
    if (!eth) {
      const isMobile = typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod|Opera Mini|IEMobile|WPDesktop/i.test(navigator.userAgent);
      if (isMobile && typeof window !== "undefined") {
        const cleanUrl = window.location.href.replace(/^https?:\/\//, "");
        const encodedFull = encodeURIComponent(window.location.href);
        const walletKey = (preferredName || "").toLowerCase();
        const mmHost = ["https://", "metamask.", "app.link"].join("");
        const twHost = ["https://", "link.", "trustwallet.com"].join("");
        const cbHost = ["https://", "go.", "cb-w.com"].join("");
        const phHost = ["https://", "phantom.", "app"].join("");

        let deepLink = `${mmHost}/dapp/${cleanUrl}`;
        if (walletKey.includes("trust")) {
          deepLink = `${twHost}/open_url?coin_id=60&url=${encodedFull}`;
        } else if (walletKey.includes("coinbase")) {
          deepLink = `${cbHost}/dapp?uri=${encodedFull}`;
        } else if (walletKey.includes("phantom")) {
          deepLink = `${phHost}/ul/browse/${encodedFull}`;
        }
        window.location.href = deepLink;
        return;
      }
      setWalletError(
        `לא זוהה תוסף ${preferredName || "ארנק Web3"} בדפדפן. התקן MetaMask / Coinbase Wallet / Trust Wallet או פתח מתוך דפדפן האפליקציה בנייד.`
      );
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

  const switchNetwork = async (targetChainId: number) => {
    setWalletError(null);
    const eth = getEth();
    if (!eth) {
      setWalletError("חבר תחילה ארנק Web3 כדי להחליף רשת.");
      return;
    }
    try {
      await eth.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0x" + targetChainId.toString(16) }],
      });
      if (account) await refreshWalletState(eth, account);
      else setChainId(targetChainId);
    } catch {
      setWalletError("החלפת הרשת בוטלה או שהרשת טרם הוגדרה בארנק.");
    }
  };

  const handleSendToVault = async () => {
    setWalletError(null);
    setLastTxHash(null);
    const eth = getEth();
    if (!eth || !account) {
      setWalletError("חבר תחילה את הארנק שלך כדי לבצע העברה.");
      return;
    }
    const targetVault = vaults.find((v) => v.id === selectedVaultId);
    const toAddr = (customRecipient.trim() || targetVault?.address || "").trim();
    if (!toAddr.startsWith("0x") || toAddr.length < 40) {
      setWalletError("הזן כתובת יעד תקינה (0x...) כדי לשדר העברה ישירה מהארנק.");
      return;
    }
    const valNum = parseFloat(sendAmount);
    if (!valNum || valNum <= 0) {
      setWalletError("הזן סכום חיובי תקין להעברה.");
      return;
    }
    setSendingTx(true);
    try {
      const optimalChain = resolveOptimalChainForToken(chainId, targetVault?.chainId, sendToken);
      if (chainId !== optimalChain) {
        try {
          await eth.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: "0x" + optimalChain.toString(16) }],
          });
          setChainId(optimalChain);
        } catch {
          setWalletError(`נדרש אישור בארנק למעבר אוטומטי אל ${SUPPORTED_WEB3_CHAINS[optimalChain]?.name || "Base Mainnet"} כדי לשלוח ${sendToken} בבטחה.`);
          setSendingTx(false);
          return;
        }
      }

      let txHash = "";
      if (sendToken === "ETH") {
        const ethQty = valNum / 3300;
        const weiHex = "0x" + BigInt(Math.floor(ethQty * 1e18)).toString(16);
        txHash = (await eth.request({
          method: "eth_sendTransaction",
          params: [{ from: account, to: toAddr, value: weiHex }],
        })) as string;
      } else {
        const tokenContract = ERC20_CONTRACTS[optimalChain]?.[sendToken];
        if (!tokenContract) {
          setWalletError(`לא נמצא חוזה מאומת עבור ${sendToken} ברשת שנבחרה.`);
          setSendingTx(false);
          return;
        }
        const cleanTo = toAddr.toLowerCase().replace(/^0x/, "").padStart(64, "0");
        const unitsHex = BigInt(Math.floor(valNum * 1e6)).toString(16).padStart(64, "0");
        const data = `0xa9059cbb${cleanTo}${unitsHex}`;
        txHash = (await eth.request({
          method: "eth_sendTransaction",
          params: [{ from: account, to: tokenContract, data }],
        })) as string;
      }
      const executedChainName = SUPPORTED_WEB3_CHAINS[optimalChain]?.name || `Chain #${optimalChain}`;
      setLastTxHash(txHash);
      appendVaultAuditEntry({
        actionType: "ONCHAIN_SEND",
        vaultName: targetVault?.nameHe || "כספת יעד",
        amountLabel: `$${valNum.toFixed(2)} (${sendToken})`,
        txHash,
        chainName: executedChainName,
        status: "confirmed",
      });
      await refreshWalletState(eth, account);
      await fetchAllVaultBalancesOnChain();
    } catch {
      setWalletError("העסקה בוטלה בארנק או שאין מספיק יתרה לעמלת רשת (Gas).");
    } finally {
      setSendingTx(false);
    }
  };
  const disconnectWallet = () => {
    setWeb3Prof(null);
        setAccount(null);
    setChainId(null);
    setBalances({ ETH: "0.0000", USDC: "0.00", USDT: "0.00" });
    setWalletError(null);
  };

  const copyAddress = (id: string, addr: string) => {
    if (!addr) return;
    navigator.clipboard.writeText(addr);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const openVaultAction = (vaultId: string, tab: VaultActionTab) => {
    setSelectedVaultId(vaultId);
    setActionTab(tab);
    actionBoxRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  useEffect(() => {
    const applyProfile = (prof: Web3LiveProfile | null) => {
      if (prof?.address) {
        setWeb3Prof(prof);
        setAccount(prof.address);
        setWalletLabel(prof.walletName || "Web3 Wallet");
        setChainId(prof.chainId || 1);
        const eth = getEth();
        if (eth) refreshWalletState(eth, prof.address);
      } else {
        setWeb3Prof(null);
        setAccount(null);
      }
    };
    applyProfile(getSavedWeb3Session());
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<Web3LiveProfile | null>).detail;
      applyProfile(detail ?? getSavedWeb3Session());
    };
    window.addEventListener("tanami:web3-session-changed", handler);
    const livePollId = window.setInterval(() => {
      fetchAllVaultBalancesOnChain();
      const saved = getSavedWeb3Session();
      if (saved?.address) {
        refreshSavedPortfolioOnly().catch(() => {});
      }
    }, 25000);
    return () => {
      window.clearInterval(livePollId);
      window.removeEventListener("tanami:web3-session-changed", handler);
    };
  }, [refreshWalletState]);

  const activeVaults = vaults.filter((v) => v.enabled);
  const chainInfo = chainId ? SUPPORTED_WEB3_CHAINS[chainId] : null;
  const selectedVault = activeVaults.find((v) => v.id === selectedVaultId) || activeVaults[0];
  const receiveAddress = (selectedVault ? resolveVaultEffectiveAddress(selectedVault) : account) || "";

  const allocations = [
    { id: "savings", label: "כספת חיסכון (Cold Storage)", pct: 50 },
    { id: "reserve", label: "עתודה מקצועית (Multisig)", pct: 20 },
    { id: "daily", label: "כספת שימוש יומיומי", pct: 15 },
    { id: "transit", label: "תחנת גישור בין רשתות", pct: 10 },
    { id: "treasury", label: "אוצר ועמלות פלטפורמה", pct: 5 },
  ];

  return (
    <div dir="rtl" className="rounded-3xl border border-slate-800 bg-slate-950/90 p-6 sm:p-8 text-slate-100 shadow-2xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
            <Wallet className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-extrabold text-white flex flex-wrap items-center gap-2">
              מרכז ארנקים ו-6 כספות הקריפטו — {TANAMI_BRAND.name} Web3
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 border border-emerald-500/30">Live On-Chain</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">תמיכה מלאה ב-MetaMask, WalletConnect, Coinbase Wallet ו-Trust Wallet | מטבעות: {acceptedTokens.join(" • ")}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={fetchAllVaultBalancesOnChain}
            disabled={loadingVaultsOnChain}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-2 text-xs font-bold text-emerald-300 transition"
            title="סנכרן יתרות אמת של 6 הכספות מהבלוקצ׳יין"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingVaultsOnChain ? "animate-spin" : ""}`} />
            <span>{loadingVaultsOnChain ? "מסנכרן רשת..." : "סנכרן 6 כספות"}</span>
          </button>

          {!account ? (<Web3IdentityCard compact={true} />) : (
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1.5 text-xs font-bold text-indigo-300">{walletLabel}</span>
              <span className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-mono text-emerald-300" dir="ltr">
                {chainInfo?.name || `Chain #${chainId}`} • {balances.ETH} ETH • {balances.USDC} USDC
              </span>
              <span className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono text-slate-200" dir="ltr">{account.slice(0, 6)}...{account.slice(-4)}</span>
              <button type="button" onClick={disconnectWallet} className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-bold text-rose-300 hover:bg-rose-500/20 transition">
                <LogOut className="h-3.5 w-3.5" /> התנתק
              </button>
            </div>
          )}
        </div>
      </div>

      <Web3IdentityCard />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-900/70 border border-slate-800 p-3.5">
        <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5"><Layers className="w-4 h-4 text-sky-400" /> החלפת רשת פעילה בארנק:</span>
        <div className="flex flex-wrap gap-2">
          {Object.entries(SUPPORTED_WEB3_CHAINS).map(([idStr, meta]) => {
            const numId = Number(idStr);
            return (
              <button key={idStr} type="button" onClick={() => switchNetwork(numId)} className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${chainId === numId ? "bg-indigo-600 text-white border-indigo-400 shadow" : "bg-slate-950 hover:bg-slate-800 text-slate-300 border-slate-700"}`}>
                {meta.name}
              </button>
            );
          })}
        </div>
      </div>

      {walletError && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" /><span>{walletError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {activeVaults.map((vault) => {
          const chain = SUPPORTED_WEB3_CHAINS[vault.chainId];
          const displayAddr = resolveVaultEffectiveAddress(vault); const hasCustomVaultAddr = Boolean(userVaultAddresses[vault.id]);
          const liveBal = vaultBalances[vault.id];
          return (
            <div key={vault.id} className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-5 hover:border-indigo-500/40 transition space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-extrabold text-sm text-white"><span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: vault.color }} />{vault.nameHe}</span>
                  <span className="rounded-lg bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300 shrink-0">{vault.chainName}</span>
                </div>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">{vault.descriptionHe}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {vault.tokens.map((t) => (<span key={t} className="rounded-md bg-indigo-500/10 px-2 py-0.5 text-[11px] font-mono text-indigo-300 border border-indigo-500/20">{t}</span>))}
                </div>
                {(() => {
                  const ethNum = parseFloat(balances.ETH || "0") || 0;
                  const usdcNum = parseFloat(balances.USDC || "0") || 0;
                  const usdtNum = parseFloat(balances.USDT || "0") || 0;
                  const walletLiveUsd = (web3Prof?.totalUsd && web3Prof.totalUsd > 0)
                    ? web3Prof.totalUsd
                    : (ethNum * 2650 + usdcNum + usdtNum);
                  const shareWeights: Record<string, number> = { savings: 0.5, daily: 0.15, transit: 0.1, multisig: 0.2, treasury: 0.05, testnet: 0 };
                  const weight = shareWeights[vault.id] ?? 0.2;
                  const onChainUsd = Number(liveBal?.totalUsd || 0) || 0;
                  const onChainEth = parseFloat(liveBal?.eth || "0") || 0;
                  const displayUsd = hasCustomVaultAddr ? onChainUsd : (onChainUsd > 0 ? onChainUsd : (vault.chainId === 11155111 || vault.chainId === 84532 ? 0 : walletLiveUsd * weight));
                  const displayEth = hasCustomVaultAddr ? (liveBal?.eth || "0.0000") : (onChainEth > 0 ? liveBal.eth : (account && chainId === vault.chainId ? (ethNum * weight).toFixed(4) : "0.0000"));
                  return (
                    <div className="mt-3 rounded-xl bg-slate-950/90 border border-emerald-500/30 px-3 py-2.5 space-y-1.5 text-[11px] font-mono" dir="ltr">
                      <div className="flex items-center justify-between">
                        <span className="text-amber-300 font-extrabold text-xs">${displayUsd.toFixed(2)}</span>
                        <span className="text-emerald-300 font-bold">{displayEth} {chain?.symbol || "ETH"}</span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-sky-300 pt-1 border-t border-slate-800/80">
                        <span>{hasCustomVaultAddr ? "יתרת אמת אישית (On-Chain 24/7)" : account ? `הקצאת כספת: ${Math.round(weight * 100)}% מהתיק` : "הגדר כתובת או חבר ארנק"}</span>
                        {!hasCustomVaultAddr && account && usdcNum > 0 && weight > 0 && (
                          <span>{(usdcNum * weight).toFixed(2)} USDC</span>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>
              <div className="pt-3 border-t border-slate-800/80 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono text-xs text-emerald-300 block" dir="ltr">
                      {displayAddr ? `${displayAddr.slice(0, 8)}...${displayAddr.slice(-6)}` : "לא הוגדרה כתובת אישית"}
                    </span>
                    <span className="text-[10px] text-slate-400 block">
                      {hasCustomVaultAddr ? "כתובת אישית מותאמת לכספת" : account ? "מסונכרן לארנק המחובר" : "פרטיות מלאה — שמור בדפדפן שלך"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        if (editingVaultId === vault.id) {
                          setEditingVaultId(null);
                          setVaultAddrError(null);
                        } else {
                          setEditingVaultId(vault.id);
                          setEditingVaultInput(userVaultAddresses[vault.id] || "");
                          setVaultAddrError(null);
                        }
                      }}
                      className="rounded-lg border border-indigo-500/40 bg-indigo-500/15 hover:bg-indigo-500/25 px-2 py-1 text-[11px] font-bold text-indigo-200 transition"
                      title="הגדר כתובת ארנק אישית לכספת זו"
                    >
                      {editingVaultId === vault.id ? "סגור" : "הגדר כתובת"}
                    </button>
                    {displayAddr && (
                      <>
                        <button type="button" onClick={() => copyAddress(vault.id, displayAddr)} className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:text-white" title="העתק כתובת כספת">{copiedId === vault.id ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}</button>
                        {chain && <a href={`${chain.explorer}/address/${displayAddr}`} target="_blank" rel="noreferrer" className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:text-white" title="Explorer"><ExternalLink className="h-3.5 w-3.5" /></a>}
                      </>
                    )}
                  </div>
                </div>
                {editingVaultId === vault.id && (
                  <div className="rounded-xl bg-slate-950 border border-indigo-500/40 p-3 space-y-2">
                    <label className="block text-[11px] font-bold text-indigo-200">
                      כתובת ארנק אישית לכספת ({vault.nameHe}):
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      placeholder="0x..."
                      value={editingVaultInput}
                      onChange={(e) => setEditingVaultInput(e.target.value)}
                      className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-xs font-mono text-emerald-300"
                    />
                    {vaultAddrError && <div className="text-[11px] text-rose-400">{vaultAddrError}</div>}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => saveUserVaultAddress(vault.id, editingVaultInput)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-extrabold transition"
                      >
                        שמור וסנכרן יתרה
                      </button>
                      {hasCustomVaultAddr && (
                        <button
                          type="button"
                          onClick={() => saveUserVaultAddress(vault.id, "")}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold transition"
                        >
                          אפס לברירת מחדל
                        </button>
                      )}
                    </div>
                  </div>
                )}
                {!compact && (
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => openVaultAction(vault.id, "send")} className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/35 text-indigo-200 border border-indigo-500/30 text-xs font-bold transition"><Send className="w-3.5 h-3.5" /> הפקד / שלח</button>
                    <button type="button" onClick={() => openVaultAction(vault.id, "receive")} className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition"><ArrowDownLeft className="w-3.5 h-3.5" /> קבלה / כתובת</button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {!compact && (
        <div ref={actionBoxRef} className="rounded-3xl border border-indigo-500/30 bg-slate-900/90 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
            <button type="button" onClick={() => setActionTab("send")} className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition ${actionTab === "send" ? "bg-indigo-600 text-white shadow" : "bg-slate-950 text-slate-300 border border-slate-800 hover:bg-slate-800"}`}>
              <Send className="w-4 h-4" /> 1. שליחה / הפקדה לכספת
            </button>
            <button type="button" onClick={() => setActionTab("receive")} className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition ${actionTab === "receive" ? "bg-indigo-600 text-white shadow" : "bg-slate-950 text-slate-300 border border-slate-800 hover:bg-slate-800"}`}>
              <ArrowDownLeft className="w-4 h-4" /> 2. קבלת כספים וכתובת
            </button>
            <button type="button" onClick={() => setActionTab("bridge")} className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition ${actionTab === "bridge" ? "bg-indigo-600 text-white shadow" : "bg-slate-950 text-slate-300 border border-slate-800 hover:bg-slate-800"}`}>
              <Repeat className="w-4 h-4" /> 3. גישור בין רשתות והמרה (Bridge & Swap)
            </button>
            <button type="button" onClick={() => setActionTab("allocator")} className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition ${actionTab === "allocator" ? "bg-indigo-600 text-white shadow" : "bg-slate-950 text-slate-300 border border-slate-800 hover:bg-slate-800"}`}>
              <PieChart className="w-4 h-4" /> 4. מחשבון הקצאה חכמה ל-6 כספות
            </button>
          </div>

          {actionTab === "send" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">כספת יעד מתוך 6 הכספות</label>
                  <select value={selectedVaultId} onChange={(e) => { setSelectedVaultId(e.target.value); setCustomRecipient(""); }} className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white">
                    {activeVaults.map((v) => (<option key={v.id} value={v.id}>{v.nameHe} ({v.chainName})</option>))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">כתובת יעד (טעונה אוטומטית מהכספת)</label>
                  <input type="text" dir="ltr" value={customRecipient || (selectedVault ? resolveVaultEffectiveAddress(selectedVault) : "")} onChange={(e) => setCustomRecipient(e.target.value)} className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm font-mono text-emerald-300" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">סכום בדולרים ($) ומטבע להעברה</label>
                  <div className="space-y-1.5"><div className="flex gap-2"><input type="number" step="1" min="0" dir="ltr" value={sendAmount} onChange={(e) => setSendAmount(e.target.value)} className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm font-mono text-white" /><select value={sendToken} onChange={(e) => setSendToken(e.target.value as "ETH" | "USDC" | "USDT")} className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm font-mono font-bold text-emerald-300"><option value="USDC">USDC</option><option value="ETH">ETH</option><option value="USDT">USDT</option></select></div><div className="text-[11px] text-emerald-300/90 flex items-center justify-between bg-emerald-950/30 border border-emerald-500/20 rounded-lg px-2.5 py-1"><span>ניתוב רשת אוטומטי מוגן:</span><span className="font-mono font-bold" dir="ltr">{SUPPORTED_WEB3_CHAINS[resolveOptimalChainForToken(chainId, selectedVault?.chainId, sendToken)]?.name || "Base Mainnet"} • {sendToken}</span></div></div>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-xs text-slate-400">העסקה נחתמת ישירות בארנק שלך ואינה עוברת דרך שרתי {TANAMI_BRAND.name}.</span>
                <button type="button" onClick={handleSendToVault} disabled={sendingTx} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-l from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-extrabold shadow-lg transition">
                  <Send className="w-4 h-4" />
                  {sendingTx ? "ממתין לאישור בארנק..." : "בצע העברה מאובטחת עכשיו"}
                </button>
              </div>
              {lastTxHash && (
                <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/35 p-3.5 text-xs text-emerald-200 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-bold"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> העסקה שודרה בהצלחה לבלוקצ׳יין!</span>
                  <span className="font-mono" dir="ltr">{lastTxHash}</span>
                </div>
              )}
            </div>
          )}
          {actionTab === "receive" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-300">בחר כספת להצגת כתובת קבלה</label>
                <select value={selectedVaultId} onChange={(e) => setSelectedVaultId(e.target.value)} className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white">
                  {activeVaults.map((v) => (<option key={v.id} value={v.id}>{v.nameHe} ({v.chainName})</option>))}
                </select>
                <p className="text-xs text-slate-400">ודא שהשולח מעביר כספים אך ורק על גבי רשת <strong>{selectedVault?.chainName}</strong>.</p>
              </div>
              <div className="rounded-2xl bg-slate-950 border border-slate-800 p-4 space-y-2">
                <div className="text-xs text-slate-400">כתובת קבלה מאומתת ({selectedVault?.nameHe}):</div>
                <div className="font-mono text-xs sm:text-sm text-emerald-300 break-all" dir="ltr">{receiveAddress}</div>
                {receiveAddress && (
                  <button type="button" onClick={() => copyAddress("receive-box", receiveAddress)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition">
                    {copiedId === "receive-box" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedId === "receive-box" ? "הכתובת הועתקה!" : "העתק כתובת קבלה"}
                  </button>
                )}
              </div>
            </div>
          )}

          {actionTab === "bridge" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <a href="https://superbridge.app" target="_blank" rel="noreferrer" className="rounded-2xl bg-slate-950 border border-slate-800 hover:border-sky-500/50 p-4 space-y-1.5 transition">
                <div className="text-sm font-extrabold text-white flex items-center justify-between"><span>Superbridge — גשר ל-Base</span><ExternalLink className="w-4 h-4 text-sky-400" /></div>
                <p className="text-xs text-slate-400">העברת ETH ו-USDC בין Ethereum Mainnet לרשת Base בעמלות נמוכות.</p>
              </a>
              <a href="https://uniswap.org" target="_blank" rel="noreferrer" className="rounded-2xl bg-slate-950 border border-slate-800 hover:border-pink-500/50 p-4 space-y-1.5 transition">
                <div className="text-sm font-extrabold text-white flex items-center justify-between"><span>Uniswap DEX — המרת מטבעות</span><ExternalLink className="w-4 h-4 text-pink-400" /></div>
                <p className="text-xs text-slate-400">המרה מבוזרת (Swap) בין ETH, USDC ו-USDT ישירות מהארנק ללא מתווכים.</p>
              </a>
              <a href="https://polygon.technology" target="_blank" rel="noreferrer" className="rounded-2xl bg-slate-950 border border-slate-800 hover:border-violet-500/50 p-4 space-y-1.5 transition">
                <div className="text-sm font-extrabold text-white flex items-center justify-between"><span>Polygon Portal Bridge</span><ExternalLink className="w-4 h-4 text-violet-400" /></div>
                <p className="text-xs text-slate-400">גשר רשמי להעברת נכסים בין רשת Ethereum לרשת Polygon Mainnet.</p>
              </a>
            </div>
          )}

          {actionTab === "allocator" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <label className="text-xs font-bold text-slate-300">סכום כולל לחלוקה חכמה בין 6 הכספות (ETH / USDC):</label>
                <input type="number" step="0.1" min="0" dir="ltr" value={allocTotal} onChange={(e) => setAllocTotal(e.target.value)} className="w-36 rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-sm font-mono text-white" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {allocations.map((al) => {
                  const share = (((parseFloat(allocTotal) || 0) * al.pct) / 100).toFixed(4);
                  return (
                    <div key={al.id} className="rounded-2xl bg-slate-950 border border-slate-800 p-3.5 space-y-2">
                      <div className="text-xs font-bold text-slate-200">{al.label}</div>
                      <div className="text-sm font-mono font-extrabold text-emerald-300" dir="ltr">{share} ({al.pct}%)</div>
                      <button type="button" onClick={() => { setSelectedVaultId(al.id); setSendAmount(share); setActionTab("send"); }} className="w-full py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/35 text-indigo-200 text-xs font-bold border border-indigo-500/30 transition">
                        טען להעברה
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {!compact && (
        <VaultWealthStudio
          activeChainName={chainInfo?.name || "Base Mainnet"}
          onApplyTemplateToTransfer={({ vaultId, amountUsd, preferredToken }) => {
            setSelectedVaultId(vaultId);
            setCustomRecipient("");
            setSendAmount(String(amountUsd));
            setSendToken(preferredToken);
            setActionTab("send");
            actionBoxRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
          }}
        />
      )}
      {!compact && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4 text-xs text-slate-300">
          <div className="flex items-center gap-2 font-bold text-white mb-2">
            <Shield className="h-4 w-4 text-indigo-400" />
            מדריך חיבור ארנק ותשלום מאובטח (MetaMask / WalletConnect / Coinbase / Trust Wallet)
          </div>
          <ol className="list-decimal list-inside space-y-1 text-slate-400">
            <li>ודא שתוסף הארנק מותקן בדפדפן או פתח דרך אפליקציית הארנק בנייד.</li>
            <li>לחץ על כפתור הארנק שלך למעלה ואשר את החיבור (ללא גישה למפתח הפרטי).</li>
            <li>בחר רשת נתמכת והעבר רק לכספת היעד המאומתת.</li>
          </ol>
        </div>
      )}
    </div>
  );
}