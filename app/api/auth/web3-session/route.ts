import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
const PUBLIC_ROW_ID = "00000000-0000-0000-0000-000000000000";
const EVM_ADDR_RE = /^0x[a-fA-F0-9]{40}$/;
const EVM_SIG_RE = /^0x[a-fA-F0-9]{130}$/;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const p = body?.profile;
    if (
      !p?.address ||
      typeof p.address !== "string" ||
      !EVM_ADDR_RE.test(p.address) ||
      typeof p.signature !== "string" ||
      !EVM_SIG_RE.test(p.signature)
    ) {
      return NextResponse.json({ error: "Invalid Web3 signature or address" }, { status: 400 });
    }

    const supabase = await createServerSupabase();
    const { data: row } = await supabase
      .from("tanami_os_state")
      .select("payload")
      .eq("user_id", PUBLIC_ROW_ID)
      .maybeSingle();

    const currentPayload = (row?.payload as Record<string, unknown>) || {};
    const existingList = Array.isArray(currentPayload.web3Sessions) ? currentPayload.web3Sessions : [];
    const addrLower = p.address.toLowerCase();

    const filtered = existingList.filter(
      (item: Record<string, unknown>) => String(item.address || "").toLowerCase() !== addrLower
    );

    const updatedList = [
      {
        address: p.address,
        shortAddress: String(p.shortAddress || `${p.address.slice(0, 6)}...${p.address.slice(-4)}`),
        walletName: String(p.walletName || "Web3 Wallet").slice(0, 40),
        chainId: Number(p.chainId) || 1,
        chainName: String(p.chainName || "Ethereum Mainnet").slice(0, 40),
        balanceFormatted: String(p.balanceFormatted || "0.0000").slice(0, 24),
        nativeSymbol: String(p.nativeSymbol || "ETH").slice(0, 12),
        totalUsd: typeof p.totalUsd === "number" && Number.isFinite(p.totalUsd) ? Number(p.totalUsd.toFixed(2)) : 0,
        txCount: Number(p.txCount) || 0,
        trustTier: String(p.trustTier || "Web3 Verified").slice(0, 32),
        role: "web3_member",
        planTier: "free",
        verifiedAt: new Date().toISOString(),
      },
      ...filtered,
    ].slice(0, 50);

    await supabase.from("tanami_os_state").upsert({
      user_id: PUBLIC_ROW_ID,
      payload: { ...currentPayload, web3Sessions: updatedList },
      updated_at: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true, role: "web3_member", planTier: "free", count: updatedList.length });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}