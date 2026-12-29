import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function isSafePublicUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host.startsWith("127.") ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      host.startsWith("169.254.") ||
      host.endsWith(".local") ||
      host.endsWith(".internal")
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function extractXmlTag(block: string, tag: string): string {
  const cdataRegex = new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>`, "i");
  const cdataMatch = block.match(cdataRegex);
  if (cdataMatch?.[1]) return cdataMatch[1].trim();
  const plainRegex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const plainMatch = block.match(plainRegex);
  return plainMatch?.[1] ? plainMatch[1].replace(/<[^>]+>/g, "").trim() : "";
}

export async function POST(req: Request) {
  try {
    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    const allowedEmail = process.env.ADMIN_EMAIL?.toLowerCase();
    if (!user || !user.email || (allowedEmail && user.email.toLowerCase() !== allowedEmail)) {
      return NextResponse.json({ ok: false, message: "אין הרשאת מנהל." }, { status: 401 });
    }

    const body = await req.json();
    const endpointUrl = String(body.endpointUrl || "").trim();
    const httpMethod = body.httpMethod === "POST" ? "POST" : "GET";
    const apiKey = String(body.apiKey || "").trim();
    const authHeaderName = String(body.authHeaderName || "").trim();
    const category = String(body.category || "custom");

    if (!endpointUrl || !isSafePublicUrl(endpointUrl)) {
      return NextResponse.json({ ok: false, message: "כתובת URL חייבת להתחיל ב-https:// ולהיות כתובת אינטרנט ציבורית תקינה." }, { status: 400 });
    }

    const headers: Record<string, string> = {
      "User-Agent": "Tanami360-Studio-Connector/1.0",
      "Accept": "application/json, application/xml, text/xml, */*",
    };
    if (apiKey && authHeaderName) {
      headers[authHeaderName] = authHeaderName.toLowerCase() === "authorization" && !apiKey.startsWith("Bearer ")
        ? `Bearer ${apiKey}`
        : apiKey;
    }

    let fetchUrl = endpointUrl;
    if (category === "ai" && endpointUrl.includes("googleapis.com") && apiKey) {
      const u = new URL(endpointUrl);
      u.searchParams.set("key", apiKey);
      fetchUrl = u.toString();
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);

    const fetchOptions: RequestInit = {
      method: httpMethod,
      headers,
      signal: controller.signal,
    };

    if (httpMethod === "POST") {
      headers["Content-Type"] = "application/json";
      if (category === "ai" && endpointUrl.includes("googleapis.com")) {
        fetchOptions.body = JSON.stringify({
          contents: [{ parts: [{ text: "החזר משפט קצר בעברית: החיבור ל-Tanami360 Studio תקין." }] }],
        });
      } else {
        fetchOptions.body = JSON.stringify({ ping: "tanami360", timestamp: new Date().toISOString() });
      }
    }

    const res = await fetch(fetchUrl, fetchOptions);
    clearTimeout(timeout);
    const rawText = await res.text();

    if (!res.ok) {
      return NextResponse.json({
        ok: false,
        status: res.status,
        message: `השרת החיצוני החזיר שגיאה (${res.status}). בדוק את כתובת ה-Endpoint או את המפתח הסודי.`,
      });
    }

    const importedPreviews: Array<{ title: string; summary: string; link: string }> = [];
    if (category === "rss" || rawText.includes("<rss") || rawText.includes("<feed")) {
      const itemMatches = rawText.match(/<item[\s\S]*?<\/item>/gi) || rawText.match(/<entry[\s\S]*?<\/entry>/gi) || [];
      for (const block of itemMatches.slice(0, 5)) {
        const title = extractXmlTag(block, "title");
        const summary = extractXmlTag(block, "description") || extractXmlTag(block, "summary");
        const link = extractXmlTag(block, "link");
        if (title) {
          importedPreviews.push({
            title: title.slice(0, 140),
            summary: (summary || title).slice(0, 260),
            link: link.startsWith("http") ? link : "/guides",
          });
        }
      }
    }

    return NextResponse.json({
      ok: true,
      status: res.status,
      message: importedPreviews.length > 0
        ? `חיבור הצליח (HTTP ${res.status})! נשלפו ${importedPreviews.length} פריטי תוכן מוכנים לייבוא.`
        : `חיבור הצליח בהצלחה (HTTP ${res.status})! השירות זמין ופעיל.`,
      importedPreviews,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "שגיאת תקשורת";
    return NextResponse.json({ ok: false, message: `הבדיקה נכשלה: ${msg}` }, { status: 200 });
  }
}