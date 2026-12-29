import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { normalizeLiveBrandHub } from "@/lib/tanami/live-brand-hub";

export const dynamic = "force-dynamic";

const PUBLIC_ROW_ID = "00000000-0000-0000-0000-000000000000";
const rateMap = new Map<string, { count: number; resetAt: number }>();

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val.replace(/<[^>]*>?/gm, "").replace(/[<>]/g, "").trim().slice(0, maxLen);
}

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const now = Date.now();
    const rec = rateMap.get(ip);
    if (rec && now < rec.resetAt) {
      if (rec.count >= 5) {
        return NextResponse.json({ error: "נשלחו יותר מדי פניות. נסה שוב בעוד שעה." }, { status: 429 });
      }
      rec.count += 1;
    } else {
      rateMap.set(ip, { count: 1, resetAt: now + 3600_000 });
    }

    const body = await req.json();
    if (body.hp_field) return NextResponse.json({ ok: true });

    const supabase = await createServerSupabase();
    const { data: adminRow } = await supabase
      .from("tanami_os_state")
      .select("user_id, payload")
      .neq("user_id", PUBLIC_ROW_ID)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!adminRow?.user_id) {
      return NextResponse.json({ error: "המערכת בהקמה ראשונית." }, { status: 503 });
    }

    const currentPayload = (adminRow.payload as Record<string, unknown>) || {};
    const hub = normalizeLiveBrandHub(currentPayload.liveBrandHub);

    if (body.action === "vote" && typeof body.postId === "string") {
      const updatedPosts = hub.communityPosts.map((p) =>
        p.id === body.postId ? { ...p, votes: (p.votes || 0) + 1 } : p
      );
      const nextHub = { ...hub, communityPosts: updatedPosts };
      await supabase
        .from("tanami_os_state")
        .update({ payload: { ...currentPayload, liveBrandHub: nextHub }, updated_at: new Date().toISOString() })
        .eq("user_id", adminRow.user_id);

      const { data: pubRow } = await supabase
        .from("tanami_os_state")
        .select("payload")
        .eq("user_id", PUBLIC_ROW_ID)
        .maybeSingle();
      if (pubRow?.payload) {
        const pubPayload = pubRow.payload as Record<string, unknown>;
        await supabase
          .from("tanami_os_state")
          .update({ payload: { ...pubPayload, liveBrandHub: nextHub }, updated_at: new Date().toISOString() })
          .eq("user_id", PUBLIC_ROW_ID);
      }
      return NextResponse.json({ ok: true });
    }

    const authorName = cleanText(body.authorName, 50);
    const topic = cleanText(body.topic, 50) || "הצעה לכלי חדש";
    const message = cleanText(body.message, 450);

    if (authorName.length < 2 || message.length < 8) {
      return NextResponse.json({ error: "נא להזין שם ותוכן של לפחות 8 תווים." }, { status: 400 });
    }

    const newPost = {
      id: `comm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      authorName,
      topic,
      message,
      visibility: "public" as const,
      status: "pending" as const,
      votes: 1,
      createdAt: new Date().toISOString(),
    };

    const nextHub = {
      ...hub,
      communityPosts: [newPost, ...hub.communityPosts].slice(0, 150),
    };

    const { error } = await supabase
      .from("tanami_os_state")
      .update({ payload: { ...currentPayload, liveBrandHub: nextHub }, updated_at: new Date().toISOString() })
      .eq("user_id", adminRow.user_id);

    if (error) {
      return NextResponse.json({ error: "שגיאה בשמירת הפנייה." }, { status: 500 });
    }

    return NextResponse.json({ ok: true, message: "ההצעה נשלחה ותפורסם מיד לאחר אישור המנהל!" });
  } catch {
    return NextResponse.json({ error: "בקשה לא תקינה." }, { status: 400 });
  }
}