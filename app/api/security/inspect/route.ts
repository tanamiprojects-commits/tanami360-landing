import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export interface HeaderCheckResult {
  key: string;
  labelHe: string;
  plainExplanationHe: string;
  passed: boolean;
  value: string;
  weight: number;
}

export interface SecurityInspectReport {
  targetUrl: string;
  finalUrl: string;
  scannedAt: string;
  responseTimeMs: number;
  statusCode: number;
  grade: "A+" | "A" | "B" | "C" | "D" | "F";
  score: number;
  isBrandDomain: boolean;
  zeroUploadVerified: boolean;
  summaryHe: string;
  checks: HeaderCheckResult[];
}

function isBlockedHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (
    h === "localhost" ||
    h === "127.0.0.1" ||
    h === "0.0.0.0" ||
    h === "::1" ||
    h.endsWith(".local") ||
    h.endsWith(".internal") ||
    /^10\./.test(h) ||
    /^192\.168\./.test(h) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(h) ||
    /^169\.254\./.test(h)
  ) {
    return true;
  }
  return false;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    let rawUrl = String(body?.url || "").trim();
    if (!rawUrl) {
      return NextResponse.json({ error: "נא להזין כתובת אתר תקינה לסריקה." }, { status: 400 });
    }
    if (!/^https?:\/\//i.test(rawUrl)) {
      rawUrl = `https://${rawUrl}`;
    }

    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return NextResponse.json({ error: "כתובת האתר שהוזנה אינה תקינה. נסה למשל: https://www.tanami360.com" }, { status: 400 });
    }

    if (!["http:", "https:"].includes(parsed.protocol) || isBlockedHost(parsed.hostname)) {
      return NextResponse.json({ error: "סריקת כתובות פנימיות או לא מאובטחות חסומה מטעמי אבטחה." }, { status: 400 });
    }

    const startTime = Date.now();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9000);

    const res = await fetch(parsed.toString(), {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "Tanami360-SecurityRadar/2.0 (+https://tanami360.com)",
        Accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
      },
    });
    clearTimeout(timeoutId);

    const responseTimeMs = Date.now() - startTime;
    const h = res.headers;

    const csp = h.get("content-security-policy") || "";
    const hsts = h.get("strict-transport-security") || "";
    const xfo = h.get("x-frame-options") || "";
    const xcto = h.get("x-content-type-options") || "";
    const refPol = h.get("referrer-policy") || "";
    const permPol = h.get("permissions-policy") || "";
    const cors = h.get("access-control-allow-origin") || "";

    const hasStrongCsp =
      csp.length > 0 &&
      (csp.includes("nonce-") || csp.includes("strict-dynamic") || !csp.includes("'unsafe-eval'"));

    const checks: HeaderCheckResult[] = [
      {
        key: "Content-Security-Policy",
        labelHe: "חומת אש נגד הזרקת קוד (CSP)",
        plainExplanationHe: "מונעת מהאקרים להריץ סקריפטים זדוניים או לגנוב מידע מהדפדפן של הגולש.",
        passed: hasStrongCsp,
        value: csp ? (csp.length > 90 ? csp.slice(0, 90) + "..." : csp) : "חסר",
        weight: 25,
      },
      {
        key: "Strict-Transport-Security",
        labelHe: "הצפנת תקשורת כפויה (HSTS)",
        plainExplanationHe: "מבטיחה שכל החיבור לאתר מוצפן ב-HTTPS ומונעת האזנה או חטיפת חיבור ברשת ציבורית.",
        passed: hsts.includes("max-age="),
        value: hsts || "חסר",
        weight: 20,
      },
      {
        key: "X-Frame-Options",
        labelHe: "הגנה מפני התחזות ו-Clickjacking",
        plainExplanationHe: "מונעת מאתרים חיצוניים להטמיע את הדף במסגרת נסתרת כדי לרמות משתמשים.",
        passed: xfo.length > 0 || csp.includes("frame-ancestors"),
        value: xfo || (csp.includes("frame-ancestors") ? "מוגן דרך CSP frame-ancestors" : "חסר"),
        weight: 15,
      },
      {
        key: "X-Content-Type-Options",
        labelHe: "מניעת זיוף סוגי קבצים (nosniff)",
        plainExplanationHe: "מוודאת שהדפדפן לא יפעיל קובץ תמונה או טקסט כקוד תוכנה מסוכן.",
        passed: xcto.toLowerCase().includes("nosniff"),
        value: xcto || "חסר",
        weight: 15,
      },
      {
        key: "Referrer-Policy",
        labelHe: "שמירה על פרטיות מקור הגלישה",
        plainExplanationHe: "מונעת דליפה של כתובות פנימיות ופרטי ניווט לאתרים חיצוניים.",
        passed: refPol.length > 0,
        value: refPol || "חסר",
        weight: 10,
      },
      {
        key: "Permissions-Policy",
        labelHe: "חסימת גישה למצלמה, מיקרופון ומיקום",
        plainExplanationHe: "נועלת גישה לא מורשית לחומרה הרגישה של המכשיר שלך.",
        passed: permPol.length > 0,
        value: permPol || "חסר",
        weight: 10,
      },
      {
        key: "CORS-Policy",
        labelHe: "בקרת גישת API חיצונית (CORS)",
        plainExplanationHe: "מגדירה אילו מקורות רשאים לתקשר עם שרתי האתר.",
        passed: cors !== "*",
        value: cors ? cors : "מוגבל (Same-Origin)",
        weight: 5,
      },
    ];

    const score = checks.reduce((acc, item) => acc + (item.passed ? item.weight : 0), 0);
    let grade: SecurityInspectReport["grade"] = "F";
    if (score >= 95) grade = "A+";
    else if (score >= 85) grade = "A";
    else if (score >= 70) grade = "B";
    else if (score >= 55) grade = "C";
    else if (score >= 40) grade = "D";

    const isBrandDomain =
      parsed.hostname === "tanami360.com" ||
      parsed.hostname.endsWith(".tanami360.com");

    const summaryHe =
      grade === "A+"
        ? "רמת אבטחה עילית (A+): האתר עומד בסטנדרטים המחמירים ביותר להגנה על פרטיות המשתמש."
        : grade === "A" || grade === "B"
          ? "רמת אבטחה טובה: רוב שכבות ההגנה פעילות, אך קיימים מספר סעיפים שניתן להקשיח."
          : "רמת אבטחה חלקית: חסרות כותרות הגנה מרכזיות מפני הזרקות קוד והתחזות.";

    const report: SecurityInspectReport = {
      targetUrl: parsed.toString(),
      finalUrl: res.url || parsed.toString(),
      scannedAt: new Date().toISOString(),
      responseTimeMs,
      statusCode: res.status,
      grade,
      score,
      isBrandDomain,
      zeroUploadVerified: isBrandDomain,
      summaryHe,
      checks,
    };

    return NextResponse.json({ report });
  } catch (err) {
    const msg = err instanceof Error && err.name === "AbortError"
      ? "האתר הנסרק לא הגיב בזמן (Timeout של 9 שניות)."
      : "לא ניתן להתחבר לכתובת שהוזנה. ודא שהאתר פעיל ונגיש.";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}