import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

const PUBLIC_ROW_ID = "00000000-0000-0000-0000-000000000000";

async function verifyAdmin() {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  const allowedEmail = process.env.ADMIN_EMAIL?.toLowerCase();
  if (!user || !user.email) return null;
  if (allowedEmail && user.email.toLowerCase() !== allowedEmail) return null;
  return { supabase, user };
}

export async function GET() {
  const auth = await verifyAdmin();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await auth.supabase
    .from("tanami_os_state")
    .select("payload, updated_at")
    .eq("user_id", auth.user.id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ payload: data?.payload || null, inboundLeads: [], updated_at: data?.updated_at || null });
}

export async function POST(req: Request) {
  const auth = await verifyAdmin();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const payload = (body.payload as Record<string, unknown>) || {};

  const { error } = await auth.supabase
    .from("tanami_os_state")
    .upsert({ user_id: auth.user.id, payload, updated_at: new Date().toISOString() });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const allReviews = Array.isArray(payload.reviews) ? payload.reviews : [];
  const approvedReviews = allReviews.filter((r: Record<string, unknown>) => r?.status === "approved");
  const publicPayload = {
    reviews: approvedReviews,
    monetization: payload.monetizationConfig || null,
    guides: Array.isArray(payload.seoGuides) ? payload.seoGuides : [],
    liveBrandHub: payload.liveBrandHub || null,
  };

  await auth.supabase
    .from("tanami_os_state")
    .upsert({ user_id: PUBLIC_ROW_ID, payload: publicPayload, updated_at: new Date().toISOString() });

  return NextResponse.json({ ok: true });
}