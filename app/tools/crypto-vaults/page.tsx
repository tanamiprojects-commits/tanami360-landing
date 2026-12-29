"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import CryptoVaultsManager from "@/components/tanami/CryptoVaultsManager";
import { Web3LeisureLab } from "@/components/tanami/Web3LeisureLab";
import { DEFAULT_CRYPTO_CONFIG, type CryptoPaymentConfig } from "@/lib/tanami/crypto-vaults-engine";

export default function CryptoVaultsPage() {
  const [cryptoCfg, setCryptoCfg] = useState<CryptoPaymentConfig>(DEFAULT_CRYPTO_CONFIG);

  useEffect(() => {
    fetch("/api/public/state")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const remoteCrypto = data?.monetization?.crypto;
        if (remoteCrypto && Array.isArray(remoteCrypto.vaults)) {
          setCryptoCfg({ ...DEFAULT_CRYPTO_CONFIG, ...remoteCrypto });
        }
      })
      .catch(() => {});
  }, []);

  return (
    <main dir="rtl" className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 mb-2">
              <ArrowRight className="h-3.5 w-3.5" />
              חזרה לדף הבית של Tanami360 Studio
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              ניהול ארנקי Web3 ו-6 כספות הקריפטו — Tanami360
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              חיבור ישיר ל-MetaMask, WalletConnect, Coinbase Wallet ו-Trust Wallet | שליטה עצמית מלאה (Non-Custodial)
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            מסונכרן בזמן אמת מול מרכז השליטה
          </div>
        </div>

        <div className="mb-8 overflow-hidden rounded-3xl border border-indigo-500/30 shadow-2xl"><img src="/images/studio/crypto-vaults-hero.jpg" alt="Tanami360 6 Crypto Vaults Web3" className="w-full h-56 sm:h-72 object-cover object-left" /></div>
        <CryptoVaultsManager vaults={cryptoCfg.vaults} acceptedTokens={cryptoCfg.acceptedTokens} />
        <Web3LeisureLab mode="vaults" />
      </div>
    </main>
  );
}