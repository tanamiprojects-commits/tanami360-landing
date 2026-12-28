import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
const PUBLIC_ROW_ID = "00000000-0000-0000-0000-000000000000";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const p = body?.profile;
    if (!p?.address || typeof p.address !== "string" || !p.address.startsWith("0x") || !p.signature) {
      return NextResponse.json({ error: "Invalid Web3 payload" }, { status: 400 });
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

    const filtered = existingList.filter((item: Record<string, unknown>) => String(item.address || "").toLowerCase() !== addrLower);
    const updatedList = [
      {
        address: p.address,
        shortAddress: p.shortAddress,
        chainId: p.chainId,
        chainName: p.chainName,
        balanceFormatted: p.balanceFormatted,
        nativeSymbol: p.nativeSymbol,
        txCount: p.txCount,
        trustTier: p.trustTier,
        verifiedAt: p.verifiedAt,
      },
      ...filtered,
    ].slice(0, 50);

    await supabase.from("tanami_os_state").upsert({
      user_id: PUBLIC_ROW_ID,
      payload: { ...currentPayload, web3Sessions: updatedList },
      updated_at: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true, count: updatedList.length });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}