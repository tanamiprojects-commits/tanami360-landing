import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const rateMap = new Map<string, { count: number; resetAt: number }>();

function sanitize(input: unknown, maxLen: number): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/<[^>]*>?/gm, "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLen);
}

function getServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export async function GET() {
  const headers = { "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0" };
  try {
    const supabase = getServiceClient();
    if (!supabase) {
      return NextResponse.json({ reviews: [], monetization: null, guides: [] }, { headers });
    }
    const { data, error: dbErr } = await supabase
      .from("tanami_os_state")
      .select("payload")
      .eq("user_id", "00000000-0000-0000-0000-000000000000")
      .maybeSingle();

    const parsed = (data?.payload as Record<string, unknown>) || {};
    return NextResponse.json(
      {
        reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
        monetization: parsed.monetization || null,
        guides: Array.isArray(parsed.guides) ? parsed.guides : [], debugErr: dbErr?.message || null, urlPrefix: (process.env.NEXT_PUBLIC_SUPABASE_URL || "").slice(0, 20),
      },
      { headers }
    );
  } catch {
    return NextResponse.json({ reviews: [], monetization: null, guides: [] }, { headers });
  }
}

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const now = Date.now();
    const record = rateMap.get(ip);
    if (record && now < record.resetAt) {
      if (record.count >= 3) {
        return NextResponse.json({ error: "יותר מדי פניות. נסה שוב בעוד שעה." }, { status: 429 });
      }
      record.count += 1;
    } else {
      rateMap.set(ip, { count: 1, resetAt: now + 3600_000 });
    }

    const body = await req.json();
    if (body.website_url) {
      return NextResponse.json({ ok: true });
    }

    const authorName = sanitize(body.authorName, 60);
    const roleOrCompany = sanitize(body.roleOrCompany, 80);
    const toolUsed = sanitize(body.toolUsed, 60);
    const content = sanitize(body.content, 500);
    const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));

    if (authorName.length < 2 || content.length < 10) {
      return NextResponse.json({ error: "נא למלא שם מלא ותוכן משוב של לפחות 10 תווים." }, { status: 400 });
    }

    const supabase = getServiceClient();
    if (!supabase) {
      return NextResponse.json({ error: "שירות הנתונים אינו זמין כרגע." }, { status: 503 });
    }

    const { data: stateRow } = await supabase
      .from("tanami_os_state")
      .select("user_id, payload")
      .neq("user_id", "00000000-0000-0000-0000-000000000000")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!stateRow?.user_id) {
      return NextResponse.json({ error: "טרם אותחל חשבון מנהל במערכת." }, { status: 503 });
    }

    const currentPayload = (stateRow.payload as Record<string, unknown>) || {};
    const existingReviews = Array.isArray(currentPayload.reviews) ? currentPayload.reviews : [];

    const newReview = {
      id: `rev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      authorName,
      roleOrCompany: roleOrCompany || "משתמש מאומת",
      toolUsed: toolUsed || "אולר כלי Tanami360",
      content,
      rating,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    const nextPayload = {
      ...currentPayload,
      reviews: [newReview, ...existingReviews].slice(0, 200),
    };

    const { error } = await supabase
      .from("tanami_os_state")
      .update({ payload: nextPayload, updated_at: new Date().toISOString() })
      .eq("user_id", stateRow.user_id);

    if (error) {
      return NextResponse.json({ error: "שגיאה בשמירת המשוב." }, { status: 500 });
    }

    return NextResponse.json({ ok: true, message: "המשוב נשלח בהצלחה וממתין לאישור מנהל." });
  } catch {
    return NextResponse.json({ error: "בקשה לא תקינה." }, { status: 400 });
  }
}