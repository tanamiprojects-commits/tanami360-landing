import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { ALL_MODULE_IDS } from "@/lib/tanami/modules-registry";

export const dynamic = "force-dynamic";
const PUBLIC_ROW_ID = "00000000-0000-0000-0000-000000000000";

async function findAdminManagedRecord(supabase: Awaited<ReturnType<typeof createServerSupabase>>, userEmailLower: string) {
  const { data: adminRow } = await supabase
    .from("tanami_os_state")
    .select("payload")
    .neq("user_id", PUBLIC_ROW_ID)
    .order("updated_at", { ascending: false })
    .limit(5);

  if (!Array.isArray(adminRow)) return null;
  for (const row of adminRow) {
    const p = (row?.payload as Record<string, unknown>) || {};
    if (Array.isArray(p.managedUsers)) {
      const hit = p.managedUsers.find((u: Record<string, unknown>) => String(u.email || "").toLowerCase() === userEmailLower);
      if (hit) return hit as Record<string, unknown>;
    }
  }
  return null;
}

export async function GET() {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !user.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: ownRow } = await supabase
    .from("tanami_os_state")
    .select("payload, updated_at")
    .eq("user_id", user.id)
    .maybeSingle();

  const ws = (ownRow?.payload as Record<string, unknown>) || {};
  const managed = await findAdminManagedRecord(supabase, user.email.toLowerCase());

  // בדיקת תוקף אוטומטית מול רישומי האדמין בזמן אמת
  if (managed) {
    const isExpired = Boolean(managed.expiresAt && new Date(String(managed.expiresAt)).getTime() < Date.now());
    const isRevoked = String(managed.status || "") === "suspended" || String(managed.planTier || "") !== "pro";
    if (isExpired || isRevoked) {
      ws.proStatus = isExpired ? "expired" : "free";
      ws.allowedModules = [];
      ws.expiresAt = managed.expiresAt || "";
    } else if (ws.verifiedToken && String(managed.workspaceToken || "") === String(ws.verifiedToken)) {
      ws.proStatus = "active";
      ws.allowedModules = Array.isArray(managed.allowedModules) ? managed.allowedModules : ALL_MODULE_IDS;
      ws.expiresAt = managed.expiresAt || "";
    }
  }

  return NextResponse.json({
    user: { id: user.id, email: user.email, created_at: user.created_at },
    workspace: ws,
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
  let allowedModules = Array.isArray(currentPayload.allowedModules) ? currentPayload.allowedModules : new Array();
  let expiresAt = String(currentPayload.expiresAt || "");

  if (body.verifyToken && typeof body.verifyToken === "string") {
    const candidate = body.verifyToken.trim();
    const matched = await findAdminManagedRecord(supabase, user.email.toLowerCase());

    if (!matched || String(matched.workspaceToken || "") !== candidate || String(matched.status || "") !== "approved" || String(matched.planTier || "") !== "pro") {
      return NextResponse.json({ error: "הטוקן שהוזן אינו תואם להרשאה פעילה עבור חשבון זה." }, { status: 403 });
    }

    if (matched.expiresAt && new Date(String(matched.expiresAt)).getTime() < Date.now()) {
      return NextResponse.json({ error: "תוקף הטוקן פג. פנה למנהל המערכת לחידוש או הארכת תוקף." }, { status: 403 });
    }

    verifiedProStatus = "active";
    verifiedToken = candidate;
    allowedModules = Array.isArray(matched.allowedModules) && matched.allowedModules.length > 0 ? matched.allowedModules : ALL_MODULE_IDS;
    expiresAt = String(matched.expiresAt || "");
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
    allowedModules,
    expiresAt,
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