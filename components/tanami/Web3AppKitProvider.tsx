"use client";

import React, { useEffect, useRef } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider, useAccount, useChainId, useDisconnect } from "wagmi";
import { createAppKit } from "@reown/appkit/react";
import { mainnet } from "@reown/appkit/networks";
import { wagmiAdapter, wagmiConfig, REOWN_PROJECT_ID, REOWN_NETWORKS } from "@/lib/tanami/appkit-config";
import { getSavedWeb3Session, refreshSavedPortfolioOnly, type Web3LiveProfile } from "@/lib/tanami/web3-auth-engine";

const queryClient = new QueryClient();

const siteUrl = ["https://", "www.", "tanami360.com"].join("");

createAppKit({
  adapters: [wagmiAdapter],
  networks: REOWN_NETWORKS,
  defaultNetwork: mainnet,
  projectId: REOWN_PROJECT_ID,
  metadata: {
    name: "Tanami360 Studio",
    description: "אולר הכלים החכמים וכספות קריפטו Non-Custodial",
    url: siteUrl,
    icons: [`${siteUrl}/brand/icon-512.png`],
  },
  features: {
    analytics: false,
    email: false,
    socials: false,
  },
  themeMode: "dark",
});

function AppKitSessionBridge() {
  const { address, isConnected, connector } = useAccount();
  const chainId = useChainId();
  const { disconnect } = useDisconnect();
  const lastSyncedAddr = useRef<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!isConnected || !address) {
      lastSyncedAddr.current = null;
      return;
    }

    const normAddr = address.toLowerCase();
    const existing = getSavedWeb3Session();
    if (existing && existing.address?.toLowerCase() === normAddr && lastSyncedAddr.current === normAddr) {
      return;
    }
    lastSyncedAddr.current = normAddr;

    const chainNames: Record<number, string> = {
      1: "Ethereum Mainnet",
      8453: "Base Mainnet",
      137: "Polygon PoS",
      42161: "Arbitrum One",
      10: "Optimism",
    };
    const nativeSymbols: Record<number, string> = {
      1: "ETH",
      8453: "ETH",
      137: "POL",
      42161: "ETH",
      10: "ETH",
    };
    const explorers: Record<number, string> = {
      1: `https://etherscan.io{address}`,
      8453: `https://basescan.org{address}`,
      137: `https://polygonscan.com{address}`,
      42161: `https://arbiscan.io{address}`,
      10: `https://etherscan.io{address}`,
    };

    const walletName = connector?.name || "WalletConnect / Mobile";
    const profile: Web3LiveProfile = {
      address,
      shortAddress: `${address.slice(0, 6)}...${address.slice(-4)}`,
      walletName,
      chainId: chainId || 1,
      chainName: chainNames[chainId] || `EVM #${chainId || 1}`,
      nativeSymbol: nativeSymbols[chainId] || "ETH",
      balanceFormatted: "0.0000",
      totalUsd: 0,
      totalIls: 0,
      holdings: [],
      usdToIlsRate: 3.31, blockNumber: 0, txCount: 0, signature: "appkit-wagmi-session", trustTier: "Web3 Verified",
      explorerUrl: explorers[chainId] || `https://etherscan.io{address}`,
      verifiedAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem("tanami_web3_live_session_v1", JSON.stringify(profile));
    } catch {}
    window.dispatchEvent(new CustomEvent("tanami:web3-session-changed", { detail: profile }));

    refreshSavedPortfolioOnly().then((updated) => {
      if (updated) {
        window.dispatchEvent(new CustomEvent("tanami:web3-session-changed", { detail: updated }));
      }
    }).catch(() => {});
  }, [address, isConnected, chainId, connector]);

  useEffect(() => {
    const onManualDisconnect = (e: Event) => {
      const detail = (e as CustomEvent<Web3LiveProfile | null>).detail;
      if (detail === null && isConnected) {
        disconnect();
      }
    };
    window.addEventListener("tanami:web3-session-changed", onManualDisconnect);
    return () => window.removeEventListener("tanami:web3-session-changed", onManualDisconnect);
  }, [isConnected, disconnect]);

  return null;
}

export default function Web3AppKitProvider({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <AppKitSessionBridge />
        {children}
      </QueryClientProvider>
    </WagmiProvider>
  );
}