import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export interface QualityMetricCheck {
  key: string;
  labelHe: string;
  detailHe: string;
  passed: boolean;
  weight: number;
}

export interface QualityInspectReport {
  targetUrl: string;
  path: string;
  scannedAt: string;
  responseTimeMs: number;
  statusCode: number;
  score: number;
  grade: "מעולה (A+)" | "טוב מאוד (A)" | "דורש שיפור (B)" | "ליקויים (C)";
  pageTitle: string;
  isBrandDomain: boolean;
  checks: QualityMetricCheck[];
}

const FALLBACK_ROUTES = [
  "/", "/tools", "/tools/security-radar", "/tools/quality-radar", "/tools/crypto-vaults",
  "/tools/my-vault", "/tools/pdf-studio", "/tools/smart-backup", "/tools/custom-os-builder",
  "/tools/image-optimizer", "/tools/media-compressor", "/tools/smartform-ai", "/tools/proofcraft-os",
  "/tools/message-studio", "/tools/digital-signature", "/tools/business-docs", "/tools/hebrew-ai-studio",
  "/smartform", "/proofcraft", "/flow", "/pricing", "/dashboard", "/about", "/contact", "/legal"
];

export async function GET(req: NextRequest) {
  try {
    const origin = req.nextUrl.origin || "https://tanami360.com";
    const res = await fetch(`${origin}/sitemap.xml`, { cache: "no-store" });
    if (res.ok) {
      const xml = await res.text();
      const matches = [...xml.matchAll(/<loc>(.*?)<\/loc>/gi)].map((m) => m[1].trim());
      if (matches.length > 0) {
        const paths = Array.from(
          new Set(
            matches.map((u) => {
              try {
                return new URL(u).pathname || "/";
              } catch {
                return "/";
              }
            })
          )
        );
        return NextResponse.json({ routes: paths, source: "sitemap-live", count: paths.length });
      }
    }
  } catch {}
  return NextResponse.json({ routes: FALLBACK_ROUTES, source: "fallback-registry", count: FALLBACK_ROUTES.length });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    let rawUrl = String(body?.url || "").trim();
    if (!rawUrl) {
      return NextResponse.json({ error: "נא להזין כתובת URL תקינה לסריקה." }, { status: 400 });
    }
    if (rawUrl.startsWith("/")) {
      const origin = req.nextUrl.origin || "https://tanami360.com";
      rawUrl = `${origin}${rawUrl}`;
    } else if (!/^https?:\/\//i.test(rawUrl)) {
      rawUrl = `https://${rawUrl}`;
    }

    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return NextResponse.json({ error: "כתובת האתר אינה תקינה." }, { status: 400 });
    }

    const startTime = Date.now();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);

    let res: Response;
    try {
      res = await fetch(parsed.toString(), {
        method: "GET",
        redirect: "follow",
        cache: "no-store",
        signal: controller.signal,
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; Tanami360QualityRadar/1.0; +https://tanami360.com)",
          Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
        },
      });
    } catch {
      clearTimeout(timeout);
      return NextResponse.json({ error: "הדף לא הגיב בזמן או חסם גישה חיצונית." }, { status: 502 });
    }
    clearTimeout(timeout);

    const responseTimeMs = Date.now() - startTime;
    const html = await res.text();
    const csp = res.headers.get("content-security-policy") || "";
    const hsts = res.headers.get("strict-transport-security") || "";

    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const pageTitle = titleMatch ? titleMatch[1].replace(/\s+/g, " ").trim() : "ללא כותרת עמוד";
    const hasMetaDesc = /<meta[^>]+name=["']description["'][^>]+content=["'][^"']{15,}/i.test(html);
    const hasRtlOrLang = /<html[^>]+(dir=["']rtl["']|lang=["']he["'])/i.test(html);
    const hasMainLandmark = /<(main|header|footer|h1)\b/i.test(html);
    const hasStrictDynamicBlock = csp.includes("'strict-dynamic'");
    const isHttps = (res.url || parsed.toString()).startsWith("https://");

    const checks: QualityMetricCheck[] = [
      {
        key: "http-status",
        labelHe: "זמינות שרת וקוד תגובה תקין (HTTP 200)",
        detailHe: `סטטוס שרת: ${res.status} · זמן תגובה: ${responseTimeMs}ms`,
        passed: res.status >= 200 && res.status < 300,
        weight: 25,
      },
      {
        key: "hydration-csp",
        labelHe: "תאימות JavaScript ו-Hydration ללא חסימת CSP",
        detailHe: hasStrictDynamicBlock
          ? "זוהתה הנחיית strict-dynamic שעלולה לחסום סקריפטים סטטיים בדפדפן."
          : "מדיניות CSP מאפשרת הרצת אפליקציה ורכיבים אינטראקטיביים בצורה תקינה.",
        passed: !hasStrictDynamicBlock,
        weight: 25,
      },
      {
        key: "seo-meta",
        labelHe: "תגיות SEO ואינדוקס גוגל (Title & Description)",
        detailHe: pageTitle !== "ללא כותרת עמוד" && hasMetaDesc ? `כותרת מאומתת: "${pageTitle.slice(0, 55)}"` : "חסרה כותרת עמוד או תיאור מטא.",
        passed: pageTitle !== "ללא כותרת עמוד" && hasMetaDesc,
        weight: 15,
      },
      {
        key: "rtl-accessibility",
        labelHe: "הנגשה ותמיכה מלאה בעברית מימין לשמאל (RTL)",
        detailHe: hasRtlOrLang ? "מוגדרות תגיות שפה וכיוון קריאה תקניות לקוראי מסך." : "חסר סימון lang='he' או dir='rtl' בתגית הראשית.",
        passed: hasRtlOrLang,
        weight: 15,
      },
      {
        key: "semantic-dom",
        labelHe: "מבנה תוכן סמנטי וניווט נקי (Semantic HTML)",
        detailHe: hasMainLandmark ? "זוהו תגיות ניווט, כותרת ראשית ותוכן מרכזי תקינים." : "מבנה תגיות חלקי.",
        passed: hasMainLandmark,
        weight: 10,
      },
      {
        key: "transport-security",
        labelHe: "הצפנת תקשורת ותקן אבטחה (HTTPS / HSTS)",
        detailHe: isHttps ? (hsts ? "חיבור מוצפן מלא כולל אכיפת HSTS." : "חיבור HTTPS פעיל.") : "חיבור לא מוצפן.",
        passed: isHttps,
        weight: 10,
      },
    ];

    const score = checks.reduce((sum, c) => sum + (c.passed ? c.weight : 0), 0);
    const grade: QualityInspectReport["grade"] =
      score >= 95 ? "מעולה (A+)" : score >= 85 ? "טוב מאוד (A)" : score >= 70 ? "דורש שיפור (B)" : "ליקויים (C)";

    const isBrandDomain = parsed.hostname === "tanami360.com" || parsed.hostname.endsWith(".tanami360.com");

    const report: QualityInspectReport = {
      targetUrl: parsed.toString(),
      path: parsed.pathname || "/",
      scannedAt: new Date().toISOString(),
      responseTimeMs,
      statusCode: res.status,
      score,
      grade,
      pageTitle,
      isBrandDomain,
      checks,
    };

    return NextResponse.json({ report });
  } catch {
    return NextResponse.json({ error: "שגיאה פנימית בביצוע בדיקת האיכות." }, { status: 500 });
  }
}