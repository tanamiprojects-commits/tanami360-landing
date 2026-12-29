export type VaultRisk = "low" | "medium" | "high" | "none";
export type VaultType = "cold" | "hot" | "contract" | "multisig" | "testnet";
export type VaultAction = "send" | "receive" | "swap" | "bridge" | "deposit";

export interface TanamiCryptoVault {
  id: string;
  name: string;
  nameHe: string;
  descriptionHe: string;
  color: string;
  risk: VaultRisk;
  type: VaultType;
  address: string;
  chainId: number;
  chainName: string;
  tokens: string[];
  actions: VaultAction[];
  enabled: boolean;
}

export interface CryptoPaymentConfig {
  enabled: boolean;
  defaultChainId: number;
  walletConnectProjectId: string;
  feeVaultAddress: string;
  acceptedTokens: string[];
  popularWallets: string[];
  vaults: TanamiCryptoVault[];
}

export const SUPPORTED_WEB3_CHAINS: Record<
  number,
  { name: string; explorer: string; symbol: string; isTestnet: boolean; rpcUrl: string }
> = {
  8453: {
    name: "Base Mainnet",
    explorer: "https://basescan.org",
    symbol: "ETH",
    isTestnet: false,
    rpcUrl: "https://mainnet.base.org",
  },
  1: {
    name: "Ethereum Mainnet",
    explorer: "https://etherscan.io",
    symbol: "ETH",
    isTestnet: false,
    rpcUrl: "https://eth.llamarpc.com",
  },
  137: {
    name: "Polygon",
    explorer: "https://polygonscan.com",
    symbol: "POL",
    isTestnet: false,
    rpcUrl: "https://polygon-bor-rpc.publicnode.com",
  },
  84532: {
    name: "Base Sepolia (Testnet)",
    explorer: "https://basescan.org",
    symbol: "ETH",
    isTestnet: true,
    rpcUrl: "https://mainnet.base.org",
  },
  11155111: {
    name: "Sepolia (Testnet)",
    explorer: "https://etherscan.io",
    symbol: "ETH",
    isTestnet: true,
    rpcUrl: "https://ethereum-sepolia-rpc.publicnode.com",
  },
};

export const DEFAULT_SIX_VAULTS: TanamiCryptoVault[] = [
  {
    id: "savings",
    name: "Savings Vault",
    nameHe: "כספת חיסכון (Cold Storage)",
    descriptionHe: "חיסכון ארוך-טווח באחסון קר וחתימה מרובה עם סיכון מינימלי.",
    color: "#22c55e",
    risk: "low",
    type: "cold",
    address: "0x56A910B1AfEE1E65c1633DB45DADA5c34D4efC0C",
    chainId: 8453,
    chainName: "Base Mainnet",
    tokens: ["ETH", "USDC", "USDT"],
    actions: ["receive", "send"],
    enabled: true,
  },
  {
    id: "daily",
    name: "Daily Spend",
    nameHe: "כספת שימוש יומיומי (Hot Wallet)",
    descriptionHe: "ארנק חם לפעילות שוטפת, תשלומים מהירים וחיבור לכרטיסי קריפטו.",
    color: "#6366f1",
    risk: "medium",
    type: "hot",
    address: "0x6176a8684f156035656E6F3B47FAAa9FC956EEBD",
    chainId: 8453,
    chainName: "Base Mainnet",
    tokens: ["ETH", "USDC"],
    actions: ["send", "receive", "swap"],
    enabled: true,
  },
  {
    id: "transit",
    name: "Transit / Bridge",
    nameHe: "תחנת גישור בין רשתות (Bridge)",
    descriptionHe: "ארנק מעבר ייעודי להעברות בין-רשתיות (Ethereum / Base / Polygon).",
    color: "#06b6d4",
    risk: "medium",
    type: "hot",
    address: "0x2df3d793b629bE41C2BbeB25600E5ea372861a6d",
    chainId: 8453,
    chainName: "Base Mainnet",
    tokens: ["ETH", "USDC"],
    actions: ["send", "receive", "bridge"],
    enabled: true,
  },
  {
    id: "sandbox",
    name: "Sandbox / Testnet",
    nameHe: "סביבת בדיקות (Testnet)",
    descriptionHe: "סביבת פיתוח ובדיקת עסקאות ברשת ניסיון בלבד ללא כספים אמיתיים.",
    color: "#eab308",
    risk: "none",
    type: "testnet",
    address: "0x225dE494371A96ded8159b5c319c858C15202BF0",
    chainId: 84532,
    chainName: "Base Sepolia (Testnet)",
    tokens: ["ETH"],
    actions: ["send", "receive"],
    enabled: true,
  },
  {
    id: "treasury",
    name: "Fee / Treasury",
    nameHe: "אוצר ועמלות פלטפורמה (Smart Contract)",
    descriptionHe: "כספת חוזה חכם (FeeVault) לקליטת עמלות ותשלומי שירותים באתר.",
    color: "#f59e0b",
    risk: "high",
    type: "contract",
    address: process.env.NEXT_PUBLIC_FEE_VAULT_ADDRESS || "0xB5e042Ce6495b4D3D88451942Bed87FF3A918E6e",
    chainId: 8453,
    chainName: "Base Mainnet",
    tokens: ["ETH", "USDC", "USDT"],
    actions: ["receive", "deposit"],
    enabled: true,
  },
  {
    id: "reserve",
    name: "Professional Reserve",
    nameHe: "עתודה מקצועית (Multisig 2-of-3)",
    descriptionHe: "גיבוי אסטרטגי באחסון קר מוגן חתימה מרובה 2 מתוך 3.",
    color: "#8b5cf6",
    risk: "low",
    type: "multisig",
    address: "0xc03308c017087f21C418bc792b41Fe835fEd3e34",
    chainId: 1,
    chainName: "Ethereum Mainnet",
    tokens: ["ETH", "USDC", "USDT"],
    actions: ["receive", "send"],
    enabled: true,
  },
];

export const DEFAULT_CRYPTO_CONFIG: CryptoPaymentConfig = {
  enabled: true,
  defaultChainId: 8453,
  walletConnectProjectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "",
  feeVaultAddress: process.env.NEXT_PUBLIC_FEE_VAULT_ADDRESS || "0xB5e042Ce6495b4D3D88451942Bed87FF3A918E6e",
  acceptedTokens: ["USDC", "USDT", "ETH"],
  popularWallets: ["MetaMask", "WalletConnect", "Coinbase Wallet", "Trust Wallet", "Rabby"],
  vaults: DEFAULT_SIX_VAULTS,
};