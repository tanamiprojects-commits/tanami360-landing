export interface Web3TokenHolding {
  symbol: string;
  name: string;
  balance: number;
  balanceFormatted: string;
  priceUsd: number;
  valueUsd: number;
  valueIls: number;
  sharePercent: number;
  chainId: number;
  chainName: string;
  isNative?: boolean;
}

export interface Web3LiveProfile {
  address: string;
  shortAddress: string;
  walletName: string;
  walletIcon?: string;
  chainId: number;
  chainName: string;
  nativeSymbol: string;
  balanceFormatted: string;
  totalUsd: number;
  totalIls: number;
  usdToIlsRate: number;
  holdings: Web3TokenHolding[];
  blockNumber: number;
  txCount: number;
  signature: string;
  verifiedAt: string;
  explorerUrl: string;
  trustTier: "Web3 Verified" | "Active On-Chain" | "Genesis Member";
}

export interface DiscoveredWalletProvider {
  uuid: string;
  name: string;
  icon: string;
  rdns: string;
  provider: Eip1193Provider;
}

export interface Eip1193Provider {
  isMetaMask?: boolean;
  isCoinbaseWallet?: boolean;
  isTrust?: boolean;
  isRabby?: boolean;
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
}

const STORAGE_KEY = "tanami_web3_session_v1";

const CHAIN_META: Record<number, { name: string; symbol: string; cgId: string; explorer: string; rpc: string }> = {
  1: { name: "Ethereum Mainnet", symbol: "ETH", cgId: "ethereum", explorer: "https://etherscan.io", rpc: "https://eth.llamarpc.com" },
  8453: { name: "Base Mainnet", symbol: "ETH", cgId: "ethereum", explorer: "https://basescan.org", rpc: "https://mainnet.base.org" },
  137: { name: "Polygon Mainnet", symbol: "POL", cgId: "matic-network", explorer: "https://polygonscan.com", rpc: "https://polygon-bor-rpc.publicnode.com" },
  42161: { name: "Arbitrum One", symbol: "ETH", cgId: "ethereum", explorer: "https://arbiscan.io", rpc: "https://arb1.arbitrum.io/rpc" },
  10: { name: "Optimism", symbol: "ETH", cgId: "ethereum", explorer: "https://etherscan.io", rpc: "https://mainnet.optimism.io" },
  56: { name: "BNB Smart Chain", symbol: "BNB", cgId: "binancecoin", explorer: "https://bscscan.com", rpc: "https://bsc-dataseed.binance.org" },
};

const MULTI_CHAIN_TOKENS: Array<{
  chainId: number;
  symbol: string;
  name: string;
  address: string;
  decimals: number;
  coingeckoId: string;
}> = [
  { chainId: 1, symbol: "USDC", name: "USD Coin", address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", decimals: 6, coingeckoId: "usd-coin" },
  { chainId: 1, symbol: "USDT", name: "Tether USD", address: "0xdAC17F958D2ee523a2206206994597C13D831ec7", decimals: 6, coingeckoId: "tether" },
  { chainId: 1, symbol: "DAI", name: "Dai Stablecoin", address: "0x6B175474E89094C44Da98b954EedeAC495271d0F", decimals: 18, coingeckoId: "dai" },
  { chainId: 1, symbol: "WBTC", name: "Wrapped Bitcoin", address: "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599", decimals: 8, coingeckoId: "wrapped-bitcoin" },
  { chainId: 8453, symbol: "USDC", name: "USD Coin (Base)", address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", decimals: 6, coingeckoId: "usd-coin" },
  { chainId: 137, symbol: "USDC", name: "USD Coin (Polygon)", address: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359", decimals: 6, coingeckoId: "usd-coin" },
  { chainId: 137, symbol: "USDT", name: "Tether (Polygon)", address: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F", decimals: 6, coingeckoId: "tether" },
];

const discoveredMap = new Map<string, DiscoveredWalletProvider>();
let eip6963Initialized = false;

export function initWalletDiscovery(): DiscoveredWalletProvider[] {
  if (typeof window === "undefined") return [];
  if (!eip6963Initialized) {
    eip6963Initialized = true;
    window.addEventListener("eip6963:announceProvider", (event: Event) => {
      const custom = event as CustomEvent<{ info: { uuid: string; name: string; icon: string; rdns: string }; provider: Eip1193Provider }>;
      if (custom?.detail?.info?.uuid && custom?.detail?.provider) {
        discoveredMap.set(custom.detail.info.uuid, {
          uuid: custom.detail.info.uuid,
          name: custom.detail.info.name,
          icon: custom.detail.info.icon,
          rdns: custom.detail.info.rdns,
          provider: custom.detail.provider,
        });
      }
    });
  }
  window.dispatchEvent(new Event("eip6963:requestProvider"));
  const list = Array.from(discoveredMap.values());
  if (list.length === 0) {
    const legacy = (window as unknown as { ethereum?: Eip1193Provider }).ethereum;
    if (legacy) {
      const name = legacy.isRabby ? "Rabby Wallet" : legacy.isMetaMask ? "MetaMask" : legacy.isCoinbaseWallet ? "Coinbase Wallet" : legacy.isTrust ? "Trust Wallet" : "Browser Web3 Wallet";
      list.push({ uuid: "legacy-injected", name, icon: "", rdns: "injected.web3", provider: legacy });
    }
  }
  return list;
}

export function formatShortWallet(addr: string): string {
  if (!addr || addr.length < 10) return addr || "";
  return addr.slice(0, 6) + "..." + addr.slice(-4);
}

export function getSavedWeb3Session(): Web3LiveProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Web3LiveProfile;
    return parsed?.address ? parsed : null;
  } catch {
    return null;
  }
}

export function clearWeb3Session(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new CustomEvent("tanami:web3-session-changed", { detail: null }));
}

export function getMobileWalletDeepLinks(currentUrl: string) {
  let targetUrl = currentUrl || "https://www.tanami360.com";
  try {
    const parsed = new URL(targetUrl);
    parsed.searchParams.set("autoconnect_wallet", "1");
    targetUrl = parsed.toString();
  } catch {}
  const cleanHost = targetUrl.replace(/^https?:\/\//, "");
  return [
    { id: "metamask", name: "MetaMask Mobile", url: "https://app.link/dapp/" + cleanHost },
    { id: "trust", name: "Trust Wallet", url: "https://trustwallet.com/open_url?coin_id=60&url=" + encodeURIComponent(targetUrl) },
    { id: "coinbase", name: "Coinbase Wallet", url: "https://cb-w.com/dapp?uri=" + encodeURIComponent(targetUrl) },
  ];
}

async function fetchLivePricesAndIls(): Promise<{ pricesUsd: Record<string, number>; usdToIls: number }> {
  const fallback: Record<string, number> = {
    ethereum: 2650,
    "matic-network": 0.45,
    "usd-coin": 1,
    tether: 1,
    dai: 1,
    "wrapped-bitcoin": 94000, binancecoin: 620,
  };
  let usdToIls = 3.65;
  try {
    const res = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=ethereum,matic-network,binancecoin,usd-coin,tether,dai,wrapped-bitcoin&vs_currencies=usd,ils",
      { cache: "no-store" }
    );
    if (res.ok) {
      const data = await res.json();
      for (const key of Object.keys(fallback)) {
        if (typeof data?.[key]?.usd === "number") fallback[key] = data[key].usd;
      }
      if (typeof data?.["usd-coin"]?.ils === "number" && data["usd-coin"].ils > 0) {
        usdToIls = data["usd-coin"].ils;
      } else if (typeof data?.ethereum?.usd === "number" && typeof data?.ethereum?.ils === "number" && data.ethereum.usd > 0) {
        usdToIls = data.ethereum.ils / data.ethereum.usd;
      }
    }
  } catch {}
  return { pricesUsd: fallback, usdToIls };
}

async function rpcJsonCall(rpcUrl: string, method: string, params: unknown[]): Promise<string> {
  const res = await fetch(rpcUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  const json = await res.json();
  return typeof json?.result === "string" ? json.result : "0x0";
}

export async function scanLiveMultiChainPortfolio(address: string, activeChainId: number): Promise<{
  holdings: Web3TokenHolding[];
  totalUsd: number;
  totalIls: number;
  usdToIlsRate: number;
}> {
  const { pricesUsd, usdToIls } = await fetchLivePricesAndIls();
  const rawHoldings: Omit<Web3TokenHolding, "sharePercent">[] = [];
  const paddedOwner = address.toLowerCase().replace(/^0x/, "").padStart(64, "0");
  const balanceOfData = "0x70a08231" + paddedOwner;

  const chainsToScan = Array.from(new Set([activeChainId, 1, 8453, 137, 42161, 10, 56])).filter((id) => Boolean(CHAIN_META[id]));

  await Promise.all(
    chainsToScan.map(async (cid) => {
      const cMeta = CHAIN_META[cid];
      if (!cMeta) return;
      try {
        const nativeHex = await rpcJsonCall(cMeta.rpc, "eth_getBalance", [address, "latest"]);
        const bal = Number(BigInt(nativeHex || "0x0")) / 1e18;
        const cgId = cMeta.cgId || "ethereum";
        const price = pricesUsd[cgId] || 0;
        const valUsd = bal * price;
        if (bal > 0 || cid === activeChainId) {
          rawHoldings.push({
            symbol: cMeta.symbol,
            name: cMeta.symbol === "POL" ? "Polygon" : "Ethereum",
            balance: bal,
            balanceFormatted: bal.toFixed(4),
            priceUsd: price,
            valueUsd: valUsd,
            valueIls: valUsd * usdToIls,
            chainId: cid,
            chainName: cMeta.name,
            isNative: true,
          });
        }
      } catch {}

      const tokensOnChain = MULTI_CHAIN_TOKENS.filter((t) => t.chainId === cid);
      await Promise.all(
        tokensOnChain.map(async (tok) => {
          try {
            const hex = await rpcJsonCall(cMeta.rpc, "eth_call", [{ to: tok.address, data: balanceOfData }, "latest"]);
            const bal = Number(BigInt(hex || "0x0")) / Math.pow(10, tok.decimals);
            if (bal > 0.0001) {
              const price = pricesUsd[tok.coingeckoId] || 1;
              const valUsd = bal * price;
              rawHoldings.push({
                symbol: tok.symbol,
                name: tok.name,
                balance: bal,
                balanceFormatted: bal.toFixed(tok.decimals === 8 ? 5 : 2),
                priceUsd: price,
                valueUsd: valUsd,
                valueIls: valUsd * usdToIls,
                chainId: cid,
                chainName: cMeta.name,
              });
            }
          } catch {}
        })
      );
    })
  );

  const totalUsd = rawHoldings.reduce((acc, item) => acc + item.valueUsd, 0);
  const totalIls = totalUsd * usdToIls;

  const holdings: Web3TokenHolding[] = rawHoldings
    .sort((a, b) => b.valueUsd - a.valueUsd)
    .map((item) => ({
      ...item,
      sharePercent: totalUsd > 0 ? Math.round((item.valueUsd / totalUsd) * 100) : item.isNative ? 100 : 0,
    }));

  return { holdings, totalUsd, totalIls, usdToIlsRate: usdToIls };
}

export async function refreshSavedPortfolioOnly(): Promise<Web3LiveProfile | null> {
  const existing = getSavedWeb3Session();
  if (!existing) return null;
  let liveChainId = existing.chainId;
  const discovered = typeof window !== "undefined" ? initWalletDiscovery() : []; const matched = discovered.find((d) => d.name === existing.walletName) || discovered.find((d) => d.provider.isMetaMask) || discovered[0]; const winEth = matched?.provider || (typeof window !== "undefined" ? (window as unknown as { ethereum?: Eip1193Provider }).ethereum : undefined);
  try {
    if (winEth) {
      const hexCid = (await winEth.request({ method: "eth_chainId" })) as string;
      const parsed = parseInt(hexCid, 16);
      if (!Number.isNaN(parsed) && parsed > 0) liveChainId = parsed;
    }
  } catch {}
  const cMeta = CHAIN_META[liveChainId];
  const portfolio = await scanLiveMultiChainPortfolio(existing.address, liveChainId);
  let holdings = [...portfolio.holdings];
  let totalUsd = portfolio.totalUsd;
  const rate = portfolio.usdToIlsRate || 3.65;

  if (totalUsd <= 0 && winEth) {
    try {
      const hexBal = (await winEth.request({ method: "eth_getBalance", params: [existing.address, "latest"] })) as string;
      const ethBal = Number(BigInt(hexBal || "0x0")) / 1e18;
      const ethUsd = ethBal * 3300;
      const directList: Web3TokenHolding[] = [];
      if (ethBal > 0) {
        directList.push({
          symbol: cMeta?.symbol || "ETH",
          name: "Ethereum",
          balance: ethBal,
          balanceFormatted: ethBal.toFixed(4),
          priceUsd: 3300,
          valueUsd: ethUsd,
          valueIls: ethUsd * rate,
          sharePercent: 100,
          chainId: liveChainId,
          chainName: cMeta?.name || existing.chainName,
          isNative: true,
        });
      }
      const usdcMap: Record<number, string> = { 8453: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", 1: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", 137: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359" };
      const usdcAddr = usdcMap[liveChainId];
      if (usdcAddr) {
        const padded = existing.address.toLowerCase().replace(/^0x/, "").padStart(64, "0");
        const hexUsdc = (await winEth.request({ method: "eth_call", params: [{ to: usdcAddr, data: "0x70a08231" + padded }, "latest"] })) as string;
        const usdcBal = Number(BigInt(hexUsdc || "0x0")) / 1e6;
        if (usdcBal > 0.0001) {
          directList.push({
            symbol: "USDC",
            name: "USD Coin",
            balance: usdcBal,
            balanceFormatted: usdcBal.toFixed(2),
            priceUsd: 1,
            valueUsd: usdcBal,
            valueIls: usdcBal * rate,
            sharePercent: 0,
            chainId: liveChainId,
            chainName: cMeta?.name || existing.chainName,
          });
        }
      }
      const sumDirect = directList.reduce((s, x) => s + x.valueUsd, 0);
      if (sumDirect > 0) {
        holdings = directList.map((x) => ({ ...x, sharePercent: Math.round((x.valueUsd / sumDirect) * 100) }));
        totalUsd = sumDirect;
      }
    } catch {}
  }

  const primary = holdings.find((h) => h.chainId === liveChainId && h.isNative) || holdings.find((h) => h.isNative);
  const updated: Web3LiveProfile = {
    ...existing,
    chainId: liveChainId,
    chainName: cMeta ? cMeta.name : existing.chainName,
    nativeSymbol: cMeta ? cMeta.symbol : existing.nativeSymbol,
    balanceFormatted: primary ? primary.balanceFormatted : existing.balanceFormatted,
    totalUsd,
    totalIls: totalUsd * rate,
    usdToIlsRate: rate,
    holdings,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  window.dispatchEvent(new CustomEvent("tanami:web3-session-changed", { detail: updated }));
  return updated;
}

export async function connectAndVerifyWeb3Wallet(selectedProvider?: DiscoveredWalletProvider): Promise<Web3LiveProfile> {
  if (typeof window === "undefined") throw new Error("זמין בדפדפן בלבד.");
  const discovered = initWalletDiscovery();
  const chosen = selectedProvider || discovered[0];
  const eth = chosen?.provider || (window as unknown as { ethereum?: Eip1193Provider }).ethereum;
  if (!eth) throw new Error("NO_WALLET_PROVIDER");

  const walletName = chosen?.name || (eth.isMetaMask ? "MetaMask" : eth.isCoinbaseWallet ? "Coinbase Wallet" : eth.isTrust ? "Trust Wallet" : "Web3 Wallet");

  const accounts = (await eth.request({ method: "eth_requestAccounts" })) as string[];
  const address = accounts?.[0];
  if (!address) throw new Error("לא נבחר חשבון בארנק.");

  const chainHex = (await eth.request({ method: "eth_chainId" })) as string;
  const chainId = parseInt(chainHex, 16) || 1;
  const meta = CHAIN_META[chainId] || { name: "EVM Network #" + chainId, symbol: "ETH", explorer: "https://etherscan.io", rpc: "https://cloudflare-eth.com" };

  const nonce = Math.random().toString(36).slice(2, 10).toUpperCase();
  const timestamp = new Date().toISOString();
  const msg =
    "Tanami360 Studio — אימות זהות Web3 מאובטח (ללא עלות וללא גישה לכספים)\n" +
    "ארנק: " + walletName + "\n" +
    "כתובת: " + address + "\n" +
    "רשת: " + meta.name + "\n" +
    "קוד אימות: " + nonce + " | " + timestamp;

  const signature = (await eth.request({ method: "personal_sign", params: [msg, address] })) as string;

  const [balHex, blockHex, txHex, portfolio] = await Promise.all([
    eth.request({ method: "eth_getBalance", params: [address, "latest"] }) as Promise<string>,
    eth.request({ method: "eth_blockNumber" }) as Promise<string>,
    eth.request({ method: "eth_getTransactionCount", params: [address, "latest"] }) as Promise<string>,
    scanLiveMultiChainPortfolio(address, chainId),
  ]);

  const wei = BigInt(balHex || "0x0");
  const ethVal = Number(wei) / 1e18;
  const txCount = parseInt(txHex || "0x0", 16) || 0;
  const blockNumber = parseInt(blockHex || "0x0", 16) || 0;
  const trustTier = txCount >= 25 ? "Genesis Member" : txCount >= 3 ? "Active On-Chain" : "Web3 Verified";

  const profile: Web3LiveProfile = {
    address,
    shortAddress: formatShortWallet(address),
    walletName,
    walletIcon: chosen?.icon,
    chainId,
    chainName: meta.name,
    nativeSymbol: meta.symbol,
    balanceFormatted: ethVal.toFixed(4),
    totalUsd: portfolio.totalUsd,
    totalIls: portfolio.totalIls,
    usdToIlsRate: portfolio.usdToIlsRate,
    holdings: portfolio.holdings,
    blockNumber,
    txCount,
    signature,
    verifiedAt: timestamp,
    explorerUrl: meta.explorer + "/address/" + address,
    trustTier,
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  window.dispatchEvent(new CustomEvent("tanami:web3-session-changed", { detail: profile }));

  fetch("/api/auth/web3-session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profile }),
  }).catch(() => {});

  return profile;
}