import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { ALL_MODULE_IDS } from "@/lib/tanami/modules-registry";
import crypto from "crypto";

export const dynamic = "force-dynamic";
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

  const { data: adminRow } = await auth.supabase
    .from("tanami_os_state")
    .select("payload")
    .eq("user_id", auth.user.id)
    .maybeSingle();

  const payload = (adminRow?.payload as Record<string, unknown>) || {};
  let managedUsers = Array.isArray(payload.managedUsers) ? [...payload.managedUsers] : [];
  const cloudflareConfig = (payload.cloudflareConfig as Record<string, string>) || { accountId: "", zoneId: "", apiTokenMasked: "", accessDomain: "" };

  const ownerEmail = (auth.user.email || "").toLowerCase();
  const hasOwner = managedUsers.some((u: Record<string, unknown>) => String(u.email).toLowerCase() === ownerEmail);
  if (!hasOwner) {
    const ownerToken = `T360-CF-OWNER-${crypto.randomBytes(14).toString("hex").toUpperCase()}`;
    const ownerEntry = {
      id: auth.user.id,
      email: ownerEmail,
      fullName: "Tanami360 Studio (Owner)",
      role: "founder",
      planTier: "pro",
      status: "approved",
      workspaceToken: ownerToken,
      allowedModules: ALL_MODULE_IDS,
      expiresAt: "",
      cfPolicyEnabled: true,
      auditNotes: "מייסד, אדריכל מערכות ומנהל ראשי (Owner — גישה מלאה ללא הגבלת זמן)",
      updatedAt: new Date().toISOString(),
    };
    managedUsers = [ownerEntry, ...managedUsers];
    await auth.supabase
      .from("tanami_os_state")
      .upsert({ user_id: auth.user.id, payload: { ...payload, managedUsers }, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
  }

  return NextResponse.json({ managedUsers, cloudflareConfig, publicRowId: PUBLIC_ROW_ID });
}

export async function POST(req: Request) {
  const auth = await verifyAdmin();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { data: adminRow } = await auth.supabase
    .from("tanami_os_state")
    .select("payload")
    .eq("user_id", auth.user.id)
    .maybeSingle();

  const currentPayload = (adminRow?.payload as Record<string, unknown>) || {};
  let managedUsers = Array.isArray(currentPayload.managedUsers) ? [...currentPayload.managedUsers] : [];
  let cloudflareConfig = (currentPayload.cloudflareConfig as Record<string, string>) || {};

  if (body.action === "save_cloudflare" && body.cloudflareConfig) {
    cloudflareConfig = body.cloudflareConfig;
  }

  if (body.action === "upsert_user" && body.userRecord) {
    const rec = body.userRecord as Record<string, unknown>;
    const email = String(rec.email || "").trim().toLowerCase();
    if (!email) return NextResponse.json({ error: "Missing email" }, { status: 400 });

    const existing = managedUsers.find((u: Record<string, unknown>) => String(u.email).toLowerCase() === email) as Record<string, unknown> | undefined;
    const isOwner = existing?.role === "founder" || email === (auth.user.email || "").toLowerCase();
    const generateToken = Boolean(rec.generateToken);
    const rawRand = crypto.randomBytes(18).toString("hex").toUpperCase();
    const prefix = isOwner ? "T360-CF-OWNER-" : "T360-CF-";
    const signedToken = generateToken ? `${prefix}${rawRand}` : String(rec.workspaceToken || existing?.workspaceToken || "");

    const modules = Array.isArray(rec.allowedModules) && rec.allowedModules.length > 0
      ? rec.allowedModules.map(String)
      : ALL_MODULE_IDS;

    const entry = {
      id: String(rec.id || existing?.id || `usr_${Date.now()}`),
      email,
      fullName: String(rec.fullName || existing?.fullName || email.split("@")[0]),
      role: isOwner ? "founder" : "client",
      planTier: rec.planTier === "pro" ? "pro" : "free",
      status: rec.status || "approved",
      workspaceToken: signedToken,
      allowedModules: isOwner ? ALL_MODULE_IDS : modules,
      expiresAt: isOwner ? "" : String(rec.expiresAt || ""),
      cfPolicyEnabled: Boolean(rec.cfPolicyEnabled),
      auditNotes: String(rec.auditNotes || ""),
      updatedAt: new Date().toISOString(),
    };

    const idx = managedUsers.findIndex((u: Record<string, unknown>) => String(u.email).toLowerCase() === email);
    if (idx >= 0) {
      managedUsers[idx] = { ...managedUsers[idx], ...entry };
    } else {
      managedUsers = [entry, ...managedUsers];
    }
  }

  if (body.action === "revoke_user" && body.email) {
    const targetEmail = String(body.email).toLowerCase();
    managedUsers = managedUsers.map((u: Record<string, unknown>) =>
      String(u.email).toLowerCase() === targetEmail && u.role !== "founder"
        ? { ...u, planTier: "free", status: "suspended", workspaceToken: "", allowedModules: [], cfPolicyEnabled: false, updatedAt: new Date().toISOString() }
        : u
    );
  }

  const nextPayload = { ...currentPayload, managedUsers, cloudflareConfig };
  const { error } = await auth.supabase
    .from("tanami_os_state")
    .upsert({ user_id: auth.user.id, payload: nextPayload, updated_at: new Date().toISOString() }, { onConflict: "user_id" });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, managedUsers, cloudflareConfig });
}