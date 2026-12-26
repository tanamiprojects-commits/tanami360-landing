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
    auth.supabase.from("tanami_leads").select("*").order("created_at", { ascending: false }).limit(100),
  ]);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ payload: data?.payload || null, inboundLeads: leads || [], updated_at: data?.updated_at || null });
}

export async function POST(req: Request) {
  const auth = await verifyAdmin();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { error } = await auth.supabase
    .from("tanami_os_state")
    .upsert({ user_id: auth.user.id, payload: body.payload, updated_at: new Date().toISOString() });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}