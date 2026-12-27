import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
const PUBLIC_ROW_ID = "00000000-0000-0000-0000-000000000000";

export async function GET() {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: ownRow } = await supabase
    .from("tanami_os_state")
    .select("payload, updated_at")
    .eq("user_id", user.id)
    .maybeSingle();

  return NextResponse.json({
    user: { id: user.id, email: user.email, created_at: user.created_at },
    workspace: ownRow?.payload || null,
    updated_at: ownRow?.updated_at || null,
  });
}

export async function POST(req: Request) {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !user.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { data: existingRow } = await supabase
    .from("tanami_os_state")
    .select("payload")
    .eq("user_id", user.id)
    .maybeSingle();

  const currentPayload = (existingRow?.payload as Record<string, unknown>) || {};
  let verifiedProStatus = String(currentPayload.proStatus || "free");
  let verifiedToken = String(currentPayload.verifiedToken || "");

  // אימות טוקן בצד השרת מול רשימת המשתמשים המאושרים של המנהל
  if (body.verifyToken && typeof body.verifyToken === "string") {
    const candidate = body.verifyToken.trim();
    const { data: adminRow } = await supabase
      .from("tanami_os_state")
      .select("payload")
      .neq("user_id", PUBLIC_ROW_ID)
      .neq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const adminPayload = (adminRow?.payload as Record<string, unknown>) || {};
    const managedUsers = Array.isArray(adminPayload.managedUsers) ? adminPayload.managedUsers : [];
    const userEmailLower = user.email.toLowerCase();

    const matched = managedUsers.find(
      (u: Record<string, unknown>) =>
        String(u.email || "").toLowerCase() === userEmailLower &&
        String(u.workspaceToken || "") === candidate &&
        String(u.status || "") === "approved" &&
        String(u.planTier || "") === "pro"
    );

    if (!matched) {
      return NextResponse.json({ error: "הטוקן שהוזן אינו תואם להרשאה פעילה עבור חשבון זה." }, { status: 403 });
    }
    verifiedProStatus = "active";
    verifiedToken = candidate;
  } else if (body.requestPro) {
    verifiedProStatus = "pending";
  }

  const nextPayload = {
    ...currentPayload,
    ...(body.workspace || {}),
    userEmail: user.email,
    userId: user.id,
    proStatus: verifiedProStatus,
    verifiedToken,
    proRequestedAt: body.requestPro ? new Date().toISOString() : currentPayload.proRequestedAt,
    businessNote: typeof body.businessNote === "string" ? body.businessNote.slice(0, 400) : currentPayload.businessNote,
  };

  const { error } = await supabase
    .from("tanami_os_state")
    .upsert({ user_id: user.id, payload: nextPayload, updated_at: new Date().toISOString() }, { onConflict: "user_id" });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, workspace: nextPayload });
}

export async function DELETE() {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { error } = await supabase
    .from("tanami_os_state")
    .delete()
    .eq("user_id", user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, deleted: true });
}