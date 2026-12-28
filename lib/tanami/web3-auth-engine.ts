export interface Web3LiveProfile {
  address: string;
  shortAddress: string;
  chainId: number;
  chainName: string;
  nativeSymbol: string;
  balanceFormatted: string;
  blockNumber: number;
  txCount: number;
  signature: string;
  verifiedAt: string;
  explorerUrl: string;
  trustTier: "Web3 Verified" | "Active On-Chain" | "Genesis Member";
}

const STORAGE_KEY = "tanami_web3_session_v1";

const CHAIN_META: Record<number, { name: string; symbol: string; explorer: string }> = {
  1: { name: "Ethereum Mainnet", symbol: "ETH", explorer: "https://etherscan.io" },
  8453: { name: "Base Mainnet", symbol: "ETH", explorer: "https://basescan.org" },
  137: { name: "Polygon Mainnet", symbol: "POL", explorer: "https://polygonscan.com" },
  84532: { name: "Base Sepolia (Testnet)", symbol: "ETH", explorer: "https://basescan.org" },
  11155111: { name: "Sepolia Testnet", symbol: "ETH", explorer: "https://etherscan.io" },
};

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
  const cleanHost = currentUrl.replace(/^https?:\/\//, "");
  return [
    { id: "metamask", name: "MetaMask Mobile", url: "https://app.link" + cleanHost },
    { id: "trust", name: "Trust Wallet", url: "https://trustwallet.com" + encodeURIComponent(currentUrl) },
    { id: "coinbase", name: "Coinbase Wallet", url: "https://cb-w.com" + encodeURIComponent(currentUrl) },
  ];
}
interface Eip1193Provider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
}

export async function connectAndVerifyWeb3Wallet(): Promise<Web3LiveProfile> {
  if (typeof window === "undefined") throw new Error("זמין בדפדפן בלבד.");
  const eth = (window as unknown as { ethereum?: Eip1193Provider }).ethereum;
  if (!eth) throw new Error("NO_WALLET_PROVIDER");

  const accounts = (await eth.request({ method: "eth_requestAccounts" })) as string[];
  const address = accounts?.[0];
  if (!address) throw new Error("לא נבחר חשבון בארנק.");

  const chainHex = (await eth.request({ method: "eth_chainId" })) as string;
  const chainId = parseInt(chainHex, 16) || 1;
  const meta = CHAIN_META[chainId] || { name: "EVM Network #" + chainId, symbol: "ETH", explorer: "https://etherscan.io" };

  const nonce = Math.random().toString(36).slice(2, 10).toUpperCase();
  const timestamp = new Date().toISOString();
  const msg = "Tanami360 Studio — אימות זהות Web3 מאובטח (ללא עלות וללא גישה לכספים)\n" +
    "כתובת: " + address + "\n" +
    "רשת: " + meta.name + "\n" +
    "קוד אימות: " + nonce + " | " + timestamp;

  const signature = (await eth.request({ method: "personal_sign", params: [msg, address] })) as string;

  const [balHex, blockHex, txHex] = await Promise.all([
    eth.request({ method: "eth_getBalance", params: [address, "latest"] }) as Promise<string>,
    eth.request({ method: "eth_blockNumber" }) as Promise<string>,
    eth.request({ method: "eth_getTransactionCount", params: [address, "latest"] }) as Promise<string>,
  ]);

  const wei = BigInt(balHex || "0x0");
  const ethVal = Number(wei) / 1e18;
  const txCount = parseInt(txHex || "0x0", 16) || 0;
  const blockNumber = parseInt(blockHex || "0x0", 16) || 0;
  const trustTier = txCount >= 25 ? "Genesis Member" : txCount >= 3 ? "Active On-Chain" : "Web3 Verified";

  const profile: Web3LiveProfile = {
    address,
    shortAddress: formatShortWallet(address),
    chainId,
    chainName: meta.name,
    nativeSymbol: meta.symbol,
    balanceFormatted: ethVal.toFixed(4),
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