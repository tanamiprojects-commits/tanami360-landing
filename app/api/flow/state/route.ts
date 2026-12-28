import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { DEFAULT_FLOW_CONFIG, DEFAULT_FLOW_STATS, FlowArcadeConfig, FlowArcadeStats } from "@/lib/tanami/flow-arcade-engine";

export const dynamic = "force-dynamic";
const PUBLIC_ROW_ID = "00000000-0000-0000-0000-000000000000";

export async function GET() {
  try {
    const supabase = await createServerSupabase();
    const { data: pubRow } = await supabase
      .from("tanami_os_state")
      .select("payload")
      .eq("user_id", PUBLIC_ROW_ID)
      .maybeSingle();

    const payload = (pubRow?.payload as Record<string, unknown>) || {};
    const config: FlowArcadeConfig = {
      ...DEFAULT_FLOW_CONFIG,
      ...((payload.flowArcadeConfig as Partial<FlowArcadeConfig>) || {}),
    };
    const rawStats = (payload.flowArcadeStats as Partial<FlowArcadeStats>) || {};
    const today = new Date().toISOString().slice(0, 10);
    const stats: FlowArcadeStats = {
      totalTasksCleared: Number(rawStats.totalTasksCleared ?? DEFAULT_FLOW_STATS.totalTasksCleared),
      totalSecondsSaved: Number(rawStats.totalSecondsSaved ?? DEFAULT_FLOW_STATS.totalSecondsSaved),
      dailyCompletions: rawStats.dailyDate === today ? Number(rawStats.dailyCompletions ?? 12) : 12,
      dailyDate: today,
    };

    const { data: { user } } = await supabase.auth.getUser();
    let userFlow = null;
    if (user) {
      const { data: uRow } = await supabase
        .from("tanami_os_state")
        .select("payload")
        .eq("user_id", user.id)
        .maybeSingle();
      const uPayload = (uRow?.payload as Record<string, unknown>) || {};
      userFlow = uPayload.flowProgress || null;
    }

    return NextResponse.json({ ok: true, config, stats, userFlow, isAuthenticated: Boolean(user) });
  } catch {
    return NextResponse.json({ ok: true, config: DEFAULT_FLOW_CONFIG, stats: DEFAULT_FLOW_STATS, userFlow: null, isAuthenticated: false });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const supabase = await createServerSupabase();
    const today = new Date().toISOString().slice(0, 10);

    const { data: pubRow } = await supabase
      .from("tanami_os_state")
      .select("payload")
      .eq("user_id", PUBLIC_ROW_ID)
      .maybeSingle();

    const pubPayload = (pubRow?.payload as Record<string, unknown>) || {};

    if (body.action === "admin_save_config" && body.config) {
      const nextConfig: FlowArcadeConfig = {
        ...DEFAULT_FLOW_CONFIG,
        ...body.config,
        updatedAt: new Date().toISOString(),
      };
      const nextPub = { ...pubPayload, flowArcadeConfig: nextConfig };
      await supabase.from("tanami_os_state").upsert({ user_id: PUBLIC_ROW_ID, payload: nextPub, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
      return NextResponse.json({ ok: true, config: nextConfig });
    }

    if (body.action === "complete_mission") {
      const secSaved = Math.max(5, Math.min(300, Number(body.secondsSaved || 30)));
      const prevStats = (pubPayload.flowArcadeStats as Partial<FlowArcadeStats>) || DEFAULT_FLOW_STATS;
      const nextStats: FlowArcadeStats = {
        totalTasksCleared: Number(prevStats.totalTasksCleared || 1420) + 1,
        totalSecondsSaved: Number(prevStats.totalSecondsSaved || 58400) + secSaved,
        dailyCompletions: (prevStats.dailyDate === today ? Number(prevStats.dailyCompletions || 12) : 12) + 1,
        dailyDate: today,
      };
      await supabase.from("tanami_flow_events").insert({ mission_id: String(body.missionId || "unknown"), seconds_saved: secSaved, xp_earned: Math.max(5, Math.min(200, Number(body.xpEarned || 25))) });
      const nextPub = { ...pubPayload, flowArcadeStats: nextStats };
      await supabase.from("tanami_os_state").upsert({ user_id: PUBLIC_ROW_ID, payload: nextPub, updated_at: new Date().toISOString() }, { onConflict: "user_id" });

      const { data: { user } } = await supabase.auth.getUser();
      if (user && body.userProgress) {
        const { data: uRow } = await supabase.from("tanami_os_state").select("payload").eq("user_id", user.id).maybeSingle();
        const uPayload = (uRow?.payload as Record<string, unknown>) || {};
        await supabase.from("tanami_os_state").upsert({
          user_id: user.id,
          payload: { ...uPayload, flowProgress: body.userProgress },
          updated_at: new Date().toISOString(),
        }, { onConflict: "user_id" });
      }
      return NextResponse.json({ ok: true, stats: nextStats });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Sync error" }, { status: 500 });
  }
}