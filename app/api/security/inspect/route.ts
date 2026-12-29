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
  disclaimerHe: string;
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
    const body = await req.json().catch(() => null);
    let rawUrl = String(body?.url || "").trim();
    if (!rawUrl) {
      return NextResponse.json({ error: "נא להזין כתובת אתר תקינה לסריקה (לדוגמה: https://tanami360.com)." }, { status: 400 });
    }
    if (!/^https?:\/\//i.test(rawUrl)) {
      rawUrl = `https://${rawUrl}`;
    }

    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return NextResponse.json({ error: "פורמט כתובת האתר אינו תקין. ודא שהכתובת כתובה נכון, לדוגמה: https://example.com" }, { status: 400 });
    }

    if (!parsed.hostname.includes(".") || !["http:", "https:"].includes(parsed.protocol) || isBlockedHost(parsed.hostname)) {
      return NextResponse.json({ error: "הכתובת שהוזנה אינה דומיין ציבורי תקין או שהיא חסומה מטעמי אבטחה." }, { status: 400 });
    }

    const startTime = Date.now();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9000);

    let res: Response;
    try {
      res = await fetch(parsed.toString(), {
        method: "GET",
        redirect: "follow",
        cache: "no-store",
        signal: controller.signal,
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; Tanami360SecurityInspector/2.2; +https://tanami360.com)",
          Accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
        },
      });
    } catch (fetchErr: unknown) {
      clearTimeout(timeoutId);
      const errObj = fetchErr as { name?: string; cause?: { code?: string } };
      if (errObj?.name === "AbortError") {
        return NextResponse.json({ error: "זמן ההמתנה הסתיים (Timeout): האתר הנסרק לא הגיב תוך 9 שניות." }, { status: 504 });
      }
      if (errObj?.cause?.code === "ENOTFOUND") {
        return NextResponse.json({ error: `הדומיין "${parsed.hostname}" לא נמצא ברשת (שגיאת DNS). בדוק שאין שגיאת כתיב בכתובת.` }, { status: 404 });
      }
      return NextResponse.json({ error: "לא ניתן ליצור חיבור מאובטח לאתר הנסרק. ייתכן שהשרת חוסם סריקות חיצוניות או אינו זמין." }, { status: 502 });
    }
    clearTimeout(timeoutId);

    const responseTimeMs = Date.now() - startTime;
    const h = res.headers;

    const csp = h.get("content-security-policy") || "";
    const hsts = h.get("strict-transport-security") || "";
    const xfo = h.get("x-frame-options") || "";
    const xcto = h.get("x-content-type-options") || "";
    const refPol = h.get("referrer-policy") || "";
    const permPol = h.get("permissions-policy") || "";
    const coop = h.get("cross-origin-opener-policy") || "";
    const cors = h.get("access-control-allow-origin") || "";

    const hstsMaxAgeMatch = hsts.match(/max-age=(\d+)/i);
    const hstsMaxAge = hstsMaxAgeMatch ? Number(hstsMaxAgeMatch[1]) : 0;
    const isHttps = (res.url || parsed.toString()).startsWith("https://");

    const scriptSrcMatch = csp.match(/script-src[^;]*/i)?.[0] || "";
    const hasUnsafeScript = scriptSrcMatch.includes("'unsafe-inline'") && !scriptSrcMatch.includes("'nonce-") && !scriptSrcMatch.includes("'strict-dynamic'");
    const hasValidCsp = csp.length > 0 && (csp.includes("default-src") || csp.includes("script-src") || csp.includes("frame-ancestors")) && !hasUnsafeScript;

    const checks: HeaderCheckResult[] = [
      {
        key: "Content-Security-Policy",
        labelHe: "מדיניות אבטחת תוכן (CSP)",
        plainExplanationHe: "מגדירה לדפדפן מאילו מקורות מותר לטעון סקריפטים ומשאבים, ובכך מצמצמת סיכון להזרקת קוד זדוני (XSS).",
        passed: hasValidCsp,
        value: csp ? (csp.length > 95 ? csp.slice(0, 95) + "..." : csp) : "חסר (Not Set)",
        weight: 25,
      },
      {
        key: "Strict-Transport-Security",
        labelHe: "הצפנת תקשורת כפויה (HSTS)",
        plainExplanationHe: "מחייבת את הדפדפן לתקשר מול האתר אך ורק בחיבור מוצפן (HTTPS) ומונעת שנמוך לחיבור לא מאובטח.",
        passed: isHttps && hstsMaxAge >= 15552000,
        value: hsts || (isHttps ? "חסר (HTTPS פעיל ללא כותרת HSTS)" : "חסר (חיבור HTTP לא מוצפן)"),
        weight: 20,
      },
      {
        key: "X-Frame-Options",
        labelHe: "הגנה מפני הטמעה זדונית (Clickjacking)",
        plainExplanationHe: "מונעת מאתרים חיצוניים להציג את העמוד בתוך מסגרת נסתרת (iframe) כדי להטעות גולשים.",
        passed: /^(DENY|SAMEORIGIN)$/i.test(xfo.trim()) || csp.includes("frame-ancestors"),
        value: xfo || (csp.includes("frame-ancestors") ? "מוגדר דרך CSP frame-ancestors" : "חסר (Not Set)"),
        weight: 15,
      },
      {
        key: "X-Content-Type-Options",
        labelHe: "מניעת זיוף סוגי קבצים (nosniff)",
        plainExplanationHe: "מונעת מהדפדפן לנחש סוג קובץ ולהריץ קובץ רגיל (כמו תמונה או טקסט) כקוד JavaScript.",
        passed: xcto.toLowerCase().trim() === "nosniff",
        value: xcto || "חסר (Not Set)",
        weight: 10,
      },
      {
        key: "Referrer-Policy",
        labelHe: "בקרת שיתוף כתובת מקור (Referrer-Policy)",
        plainExplanationHe: "מגבילה אילו פרטי כתובת נשלחים לאתרים חיצוניים כאשר גולש לוחץ על קישור יוצא.",
        passed: refPol.length > 0 && !refPol.toLowerCase().includes("unsafe-url"),
        value: refPol || "חסר (Not Set)",
        weight: 10,
      },
      {
        key: "Permissions-Policy",
        labelHe: "הגבלת הרשאות חומרה (Permissions-Policy)",
        plainExplanationHe: "חוסמת גישה לא נדרשת של הדף או של רכיבי צד-שלישי למצלמה, מיקרופון ומיקום גיאוגרפי.",
        passed: permPol.length > 0,
        value: permPol || "חסר (Not Set)",
        weight: 10,
      },
      {
        key: "Cross-Origin-Opener-Policy",
        labelHe: "בידוד הקשר חלון הדפדפן (COOP)",
        plainExplanationHe: "מבודדת את חלון האתר מחלונות זדוניים שנפתחים ברקע (הגנה מפני מתקפות Spectre ו-Cross-Origin).",
        passed: /^(same-origin|same-origin-allow-popups)$/i.test(coop.trim()),
        value: coop || "חסר (Not Set)",
        weight: 5,
      },
      {
        key: "Access-Control-Allow-Origin",
        labelHe: "בקרת גישה בין-דומיינית (CORS)",
        plainExplanationHe: "מוודאת שהשרת אינו פותח גישת קריאה חופשית לכל אתר באינטרנט (Wildcard *).",
        passed: cors.trim() !== "*",
        value: cors ? cors : "סגור כברירת מחדל (Same-Origin)",
        weight: 5,
      },
    ];

    const score = checks.reduce((acc, item) => acc + (item.passed ? item.weight : 0), 0);
    let grade: SecurityInspectReport["grade"] = "F";
    if (score === 100 && csp.includes("nonce-")) grade = "A+";
    else if (score >= 90) grade = "A";
    else if (score >= 75) grade = "B";
    else if (score >= 60) grade = "C";
    else if (score >= 40) grade = "D";

    const isBrandDomain =
      parsed.hostname === "tanami360.com" ||
      parsed.hostname.endsWith(".tanami360.com");

    const summaryHe =
      grade === "A+"
        ? "רמת הקשחת כותרות עילית (A+): כל 8 כותרות האבטחה התקניות פעילות ומאומתות."
        : grade === "A"
          ? "רמת הקשחת כותרות גבוהה (A): רוב מוחלט של שכבות ההגנה מוגדרות כראוי."
          : grade === "B" || grade === "C"
            ? "רמת הקשחת כותרות חלקית: חלק מכותרות ההגנה התקניות חסרות בשרת."
            : "רמת הקשחת כותרות נמוכה: חסרות כותרות הגנת דפדפן מרכזיות.";

    const disclaimerHe =
      "הבדיקה מנתחת בזמן אמת 8 כותרות אבטחה תקניות (HTTP Security Headers) שהשרת מחזיר לדפדפן, בהתאמה למתודולוגיות של SecurityHeaders ו-MDN Observatory. הבדיקה אינה מהווה מבדק חדירות (Penetration Test) לקוד הפנימי של השרת.";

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
      disclaimerHe,
      checks,
    };

    return NextResponse.json({ report });
  } catch {
    return NextResponse.json({ error: "אירעה שגיאה בלתי צפויה בעיבוד הבקשה. נסה שוב בעוד מספר שניות." }, { status: 500 });
  }
}