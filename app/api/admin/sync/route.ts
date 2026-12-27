import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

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

  const [{ data, error }, { data: leads }] = await Promise.all([
    auth.supabase.from("tanami_os_state").select("payload, updated_at").eq("user_id", auth.user.id).maybeSingle(),
    auth.supabase.from("tanami_leads").select("*").neq("source", "public_site_config").order("created_at", { ascending: false }).limit(100),
  ]);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ payload: data?.payload || null, inboundLeads: leads || [], updated_at: data?.updated_at || null });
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

  // פרסום תמונת מצב ציבורית נקייה בלבד (ביקורות מאושרות + הגדרות תמחור) לקריאה מהירה ב-API הציבורי
  const allReviews = Array.isArray(payload.reviews) ? payload.reviews : [];
  const approvedReviews = allReviews.filter((r: Record<string, unknown>) => r?.status === "approved");
  const publicSnapshot = {
    reviews: approvedReviews,
    monetization: payload.monetizationConfig || null,
    guides: Array.isArray(payload.seoGuides) ? payload.seoGuides : [],
  };

  await auth.supabase.from("tanami_leads").delete().eq("source", "public_site_config");
  await auth.supabase.from("tanami_leads").insert({
    name: "Tanami360 Public Config",
    email: "hello@tanami360.com",
    source: "public_site_config",
    notes: JSON.stringify(publicSnapshot),
  });

  return NextResponse.json({ ok: true });
}