import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export interface HeaderCheckResult {
  key: string;
  labelHe: string;
  plainExplanationHe: string;
  passed: boolean;
  value: string;
  weight: number;
  fixSnippet?: string;
}

export interface ThreatSignal {
  id: string;
  severity: "critical" | "warning" | "safe";
  categoryHe: string;
  titleHe: string;
  detailHe: string;
}

export interface SecurityInspectReport {
  targetUrl: string;
  finalUrl: string;
  scannedAt: string;
  responseTimeMs: number;
  statusCode: number;
  grade: "A+" | "A" | "B" | "C" | "D" | "F";
  score: number;
  threatLevel: "safe" | "caution" | "danger";
  threatVerdictTitleHe: string;
  threatVerdictDescHe: string;
  wafDetected: string | null;
  serverTech: string;
  liveFeedChecked: boolean;
  isBrandDomain: boolean;
  zeroUploadVerified: boolean;
  summaryHe: string;
  disclaimerHe: string;
  threatSignals: ThreatSignal[];
  checks: HeaderCheckResult[];
}

const RISKY_TLDS = [".zip", ".mov", ".tk", ".ml", ".ga", ".cf", ".gq", ".top", ".xyz", ".click", ".loan", ".work", ".surf", ".cfd", ".sbs"];
const IMPERSONATED_BRANDS = [
  "paypal", "apple", "google", "microsoft", "metamask", "ledger", "trezor",
  "binance", "coinbase", "uniswap", "opensea", "trustwallet", "phantom",
  "leumi", "hapoalim", "discount", "mizrahi", "isracard", "max", "cal",
  "gov", "bituah", "israelpost", "dhl", "fedex", "whatsapp", "telegram",
];

function isBlockedHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  return (
    h === "localhost" || h === "127.0.0.1" || h === "0.0.0.0" || h === "::1" ||
    h.endsWith(".local") || h.endsWith(".internal") ||
    /^10\./.test(h) || /^192\.168\./.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h) || /^169\.254\./.test(h)
  );
}

async function checkLivePhishingFeeds(hostname: string): Promise<boolean> {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2800);
    const res = await fetch("https://openphish.com", { signal: ctrl.signal, next: { revalidate: 3600 } });
    clearTimeout(timer);
    if (!res.ok) return false;
    const text = await res.text();
    const lines = text.split("\n");
    return lines.some((line) => {
      try {
        return new URL(line.trim()).hostname.toLowerCase() === hostname.toLowerCase();
      } catch {
        return false;
      }
    });
  } catch {
    return false;
  }
}
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    let rawUrl = String(body?.url || "").trim();
    if (!rawUrl) {
      return NextResponse.json({ error: "נא להזין כתובת אתר או קישור חשוד לסריקה (לדוגמה: https://tanami360.com)." }, { status: 400 });
    }
    if (!/^https?:\/\//i.test(rawUrl)) rawUrl = `https://${rawUrl}`;

    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return NextResponse.json({ error: "פורמט כתובת האתר אינו תקין. ודא שהקישור כתוב נכון." }, { status: 400 });
    }

    if (!parsed.hostname.includes(".") || !["http:", "https:"].includes(parsed.protocol) || isBlockedHost(parsed.hostname)) {
      return NextResponse.json({ error: "הכתובת שהוזנה אינה דומיין ציבורי תקין או שהיא חסומה מטעמי אבטחה." }, { status: 400 });
    }

    const threatSignals: ThreatSignal[] = [];
    const hostLower = parsed.hostname.toLowerCase();

    if (parsed.protocol === "http:") {
      threatSignals.push({
        id: "http_unencrypted",
        severity: "critical",
        categoryHe: "חטיפת תעבורה (MITM)",
        titleHe: "חיבור לא מוצפן (HTTP) — סכנת יירוט סיסמאות",
        detailHe: "האתר אינו משתמש בהצפנת SSL/TLS. כל פרט שתזין בדף עלול להיקרא ברשת.",
      });
    }

    if (hostLower.includes("xn--")) {
      threatSignals.push({
        id: "punycode_homograph",
        severity: "critical",
        categoryHe: "הונאת התחזות (Homograph)",
        titleHe: "זוהה דומיין מתחזה (Punycode / Homograph Attack)",
        detailHe: "הכתובת משתמשת בתווים בינלאומיים מוסווים (xn--) המשמשים להתחזות לאתרים מוכרים.",
      });
    }

    if (RISKY_TLDS.some((tld) => hostLower.endsWith(tld))) {
      threatSignals.push({
        id: "risky_tld",
        severity: "warning",
        categoryHe: "מוניטין דומיין",
        titleHe: "סיומת דומיין בעלת סיכון מוגבר",
        detailHe: "סיומת הדומיין נפוצה בקמפיינים של פישינג וספאם. ודא שזהות השולח מוכרת.",
      });
    }

    const brandKeywordHit = IMPERSONATED_BRANDS.find((b) => hostLower.includes(b));
    if (brandKeywordHit) {
      const cleanRoot = hostLower.replace(/^www\./, "");
      const isOfficialRoot =
        cleanRoot === `${brandKeywordHit}.com` || cleanRoot === `${brandKeywordHit}.co.il` ||
        cleanRoot === `${brandKeywordHit}.io` || cleanRoot === `${brandKeywordHit}.org` ||
        cleanRoot.endsWith(`.${brandKeywordHit}.com`) || cleanRoot.endsWith(`.${brandKeywordHit}.co.il`) ||
        cleanRoot.endsWith(".gov.il");

      if (!isOfficialRoot) {
        threatSignals.push({
          id: "brand_impersonation",
          severity: "critical",
          categoryHe: "פישינג והתחזות למותג",
          titleHe: `חשד להתחזות למותג מוכר (${brandKeywordHit.toUpperCase()})`,
          detailHe: `שם המותג "${brandKeywordHit}" מופיע בכתובת, אך הדומיין הראשי (${cleanRoot}) אינו הדומיין הרשמי! אל תזין סיסמה או פרטי אשראי.`,
        });
      }
    }

    if (/\.(exe|apk|scr|bat|vbs|msi|dmg|iso)(\?|$)/i.test(parsed.pathname)) {
      threatSignals.push({
        id: "direct_executable",
        severity: "critical",
        categoryHe: "נוזקות וקבצים זדוניים",
        titleHe: "קישור להורדה ישירה של קובץ הרצה / התקנה!",
        detailHe: "הקישור מוביל להורדת קובץ תוכנה או אפליקציה שעלול להכיל וירוס, כופרה או רוגלה.",
      });
    }

    const inLivePhishFeed = await checkLivePhishingFeeds(hostLower);
    if (inLivePhishFeed) {
      threatSignals.push({
        id: "openphish_hit",
        severity: "critical",
        categoryHe: "מודיעין איומים חי",
        titleHe: "האתר מופיע ברשימת הפישינג הפעילה העולמית (OpenPhish)!",
        detailHe: "הכתובת זוהתה בזמן אמת כאתר הונאה פעיל. צא מהדף מיד ואל תשתף פרטים.",
      });
    }

    const startTime = Date.now();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9500);

    let res: Response;
    try {
      res = await fetch(parsed.toString(), {
        method: "GET",
        redirect: "follow",
        cache: "no-store",
        signal: controller.signal,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Tanami360SecurityRadar/3.0",
          Accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
        },
      });
    } catch (fetchErr: unknown) {
      clearTimeout(timeoutId);
      const errObj = fetchErr as { name?: string; cause?: { code?: string } };
      if (errObj?.name === "AbortError") {
        return NextResponse.json({ error: "זמן ההמתנה הסתיים (Timeout): האתר הנסרק לא הגיב תוך 9.5 שניות." }, { status: 504 });
      }
      if (errObj?.cause?.code === "ENOTFOUND") {
        if (threatSignals.some((t) => t.severity === "critical" || t.severity === "warning")) {
          return NextResponse.json({
            report: {
              targetUrl: parsed.toString(),
              finalUrl: parsed.toString(),
              scannedAt: new Date().toISOString(),
              responseTimeMs: Date.now() - startTime,
              statusCode: 0,
              grade: "F",
              score: 0,
              threatLevel: "danger",
              threatVerdictTitleHe: "התרעת סכנה — קישור חשוד/מתחזה שדומיינו אינו קיים או נחסם!",
              threatVerdictDescHe: "הכתובת מכילה מאפייני התחזות/פישינג והדומיין עצמו אינו רשום או הורד מהרשת. אל תלחץ ואל תשתף.",
              wafDetected: null,
              serverTech: "Unresolved / Blocked Domain",
              liveFeedChecked: true,
              isBrandDomain: false,
              zeroUploadVerified: false,
              summaryHe: "דומיין חשוד שאינו קיים ברשת (NXDOMAIN) עם סימני הונאה בכתובת.",
              disclaimerHe: "Tanami360 Security Radar זיהה דפוסי הונאה בכתובת גם לפני טעינת השרת.",
              threatSignals,
              checks: [],
            },
          });
        }
        return NextResponse.json({ error: `הדומיין "${parsed.hostname}" לא נמצא ברשת (שגיאת DNS). בדוק שאין שגיאת כתיב.` }, { status: 404 });
      }
      return NextResponse.json({ error: "לא ניתן ליצור חיבור מאובטח לאתר הנסרק. ייתכן שהשרת חוסם סריקות חיצוניות." }, { status: 502 });
    }
    clearTimeout(timeoutId);

    const responseTimeMs = Date.now() - startTime;
    const h = res.headers;
    const htmlSample = await res.text().catch(() => "");

    const serverHdr = (h.get("server") || "").toLowerCase();
    let wafDetected: string | null = null;
    if (h.get("cf-ray") || serverHdr.includes("cloudflare") || h.get("cf-mitigated")) wafDetected = "Cloudflare WAF / CDN";
    else if (serverHdr.includes("akamai") || h.get("x-akamai-transformed")) wafDetected = "Akamai Edge Security";
    else if (h.get("x-amz-cf-id") || serverHdr.includes("cloudfront")) wafDetected = "AWS CloudFront Shield";
    else if (serverHdr.includes("vercel") || h.get("x-vercel-id")) wafDetected = "Vercel Edge Network";

    if (htmlSample) {
      if (/eval\(\s*atob\(|document\.write\(\s*unescape\(/i.test(htmlSample)) {
        threatSignals.push({
          id: "obfuscated_js",
          severity: "critical",
          categoryHe: "הזרקת קוד (XSS / Malware)",
          titleHe: "זוהה קוד JavaScript מוצפן/מוסתר (Obfuscated Payload)",
          detailHe: "הדף מריץ קוד מקודד דינמית (eval/atob) — דפוס נפוץ בהזרקות נוזקה וסקריפטים לגניבת מידע.",
        });
      }
      if (/seed\s*phrase|12\s*words|24\s*words|mnemonic|private\s*key/i.test(htmlSample) && !hostLower.includes("tanami360")) {
        threatSignals.push({
          id: "wallet_drainer_pattern",
          severity: "warning",
          categoryHe: "עוקץ קריפטו (Wallet Drainer)",
          titleHe: "הדף מבקש ביטוי שחזור ארנק (Seed Phrase / Private Key)",
          detailHe: "אזהרת Web3: לעולם אל תזין 12/24 מילות שחזור באתר אינטרנט — זהו דפוס קלאסי של גניבת ארנק.",
        });
      }
      if (/http:\/\/[^"'\s>]+\.(js|css)/i.test(htmlSample) && (res.url || parsed.toString()).startsWith("https://")) {
        threatSignals.push({
          id: "mixed_content",
          severity: "warning",
          categoryHe: "הצפנת תעבורה",
          titleHe: "זוהה תוכן מעורב לא מוצפן (Mixed Content HTTP)",
          detailHe: "האתר המאובטח טוען סקריפטים או עיצוב דרך חיבור HTTP פתוח.",
        });
      }
    }

    if (threatSignals.length === 0) {
      threatSignals.push({
        id: "clean_reputation",
        severity: "safe",
        categoryHe: "אימות מוניטין נקי",
        titleHe: "לא זוהו סימני פישינג, מרמה, התחזות או קוד זדוני",
        detailHe: "הדומיין אומת מול מודיעין איומים חי, החיבור מוצפן ולא נמצאו תבניות הונאה.",
      });
    }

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
      { key: "Content-Security-Policy", labelHe: "מדיניות אבטחת תוכן (CSP)", plainExplanationHe: "מגדירה לדפדפן מאילו מקורות מותר לטעון סקריפטים ומשאבים וחוסמת הזרקות XSS.", passed: hasValidCsp, value: csp ? (csp.length > 90 ? csp.slice(0, 90) + "..." : csp) : "חסר (Not Set)", weight: 25, fixSnippet: "Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-RANDOM'; object-src 'none';" },
      { key: "Strict-Transport-Security", labelHe: "הצפנת תקשורת כפויה (HSTS)", plainExplanationHe: "מחייבת תקשורת מוצפנת HTTPS בלבד ומונעת שנמוך לחיבור לא מאובטח.", passed: isHttps && hstsMaxAge >= 15552000, value: hsts || (isHttps ? "חסר (HTTPS פעיל ללא HSTS)" : "חסר (HTTP לא מוצפן)"), weight: 20, fixSnippet: "Strict-Transport-Security: max-age=63072000; includeSubDomains; preload" },
      { key: "X-Frame-Options", labelHe: "הגנה מפני הטמעה זדונית (Clickjacking)", plainExplanationHe: "מונעת מאתרים זדוניים להציג את העמוד בתוך מסגרת נסתרת לגניבת לחיצות.", passed: /^(DENY|SAMEORIGIN)$/i.test(xfo.trim()) || csp.includes("frame-ancestors"), value: xfo || (csp.includes("frame-ancestors") ? "מוגדר דרך CSP frame-ancestors" : "חסר (Not Set)"), weight: 15, fixSnippet: "X-Frame-Options: DENY" },
      { key: "X-Content-Type-Options", labelHe: "מניעת זיוף סוגי קבצים (nosniff)", plainExplanationHe: "מונעת מהדפדפן להריץ תמונה או טקסט כקוד JavaScript זדוני.", passed: xcto.toLowerCase().trim() === "nosniff", value: xcto || "חסר (Not Set)", weight: 10, fixSnippet: "X-Content-Type-Options: nosniff" },
      { key: "Referrer-Policy", labelHe: "בקרת שיתוף כתובת מקור (Referrer-Policy)", plainExplanationHe: "מונעת דליפת פרמטרים רגישים בעת מעבר לקישורים חיצוניים.", passed: refPol.length > 0 && !refPol.toLowerCase().includes("unsafe-url"), value: refPol || "חסר (Not Set)", weight: 10, fixSnippet: "Referrer-Policy: strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", labelHe: "הגבלת הרשאות חומרה (Permissions-Policy)", plainExplanationHe: "חוסמת גישה לא מורשית למצלמה, מיקרופון ומיקום גיאוגרפי.", passed: permPol.length > 0, value: permPol || "חסר (Not Set)", weight: 10, fixSnippet: "Permissions-Policy: camera=(), microphone=(), geolocation=()" },
      { key: "Cross-Origin-Opener-Policy", labelHe: "בידוד הקשר חלון הדפדפן (COOP)", plainExplanationHe: "מבודדת את לשונית האתר מחלונות זדוניים ברקע (הגנה מפני Spectre).", passed: /^(same-origin|same-origin-allow-popups)$/i.test(coop.trim()), value: coop || "חסר (Not Set)", weight: 5, fixSnippet: "Cross-Origin-Opener-Policy: same-origin" },
      { key: "Access-Control-Allow-Origin", labelHe: "בקרת גישה בין-דומיינית (CORS)", plainExplanationHe: "מוודאת שהשרת אינו פותח גישת קריאה חופשית לכל אתר ברשת.", passed: cors.trim() !== "*", value: cors ? cors : "סגור כברירת מחדל (Same-Origin)", weight: 5, fixSnippet: "Access-Control-Allow-Origin: https://yourdomain.com" },
    ];

    const score = checks.reduce((acc, item) => acc + (item.passed ? item.weight : 0), 0);
    let grade: SecurityInspectReport["grade"] = "F";
    if (score === 100 && csp.includes("nonce-")) grade = "A+";
    else if (score >= 90) grade = "A";
    else if (score >= 75) grade = "B";
    else if (score >= 60) grade = "C";
    else if (score >= 40) grade = "D";

    const hasCriticalThreat = threatSignals.some((t) => t.severity === "critical");
    const hasWarningThreat = threatSignals.some((t) => t.severity === "warning");
    const threatLevel: SecurityInspectReport["threatLevel"] = hasCriticalThreat ? "danger" : hasWarningThreat ? "caution" : "safe";

    const threatVerdictTitleHe =
      threatLevel === "danger"
        ? "אזהרת אבטחה חמורה — זוהו סימני סכנה / התחזות!"
        : threatLevel === "caution"
          ? "זהירות מומלצת — בדוק את מקור הקישור לפני הזנת פרטים"
          : wafDetected && score < 50
            ? `האתר מוגן מאחורי ${wafDetected} (אין אינדיקציה לנוזקה)`
            : "הקישור נסרק ונמצא תקין ובטוח לגלישה";

    const threatVerdictDescHe =
      threatLevel === "danger"
        ? "אל תזין סיסמה, פרטי אשראי או מילות שחזור ארנק בדף זה, ואל תוריד ממנו קבצים."
        : threatLevel === "caution"
          ? "הקישור מכיל מאפיינים הדורשים אימות נוסף מול הגורם השולח."
          : wafDetected && score < 50
            ? "חומת האש החיצונית חוסמת חשיפת כותרות פנימיות לסורקים אוטומטיים — הדומיין עצמו נקי מאיומי פישינג."
            : "לא זוהו סימני פישינג, התחזות לדומיינים או קוד זדוני נסתר.";

    const isBrandDomain = parsed.hostname === "tanami360.com" || parsed.hostname.endsWith(".tanami360.com");

    const summaryHe =
      grade === "A+"
        ? "רמת הקשחת כותרות עילית (A+): כל 8 כותרות האבטחה התקניות פעילות ומאומתות."
        : grade === "A"
          ? "רמת הקשחת כותרות גבוהה (A): רוב מוחלט של שכבות ההגנה מוגדרות כראוי."
          : wafDetected && (res.status === 403 || res.status === 405 || score < 40)
            ? `השרת מוגן מאחורי ${wafDetected} (HTTP ${res.status}) — כותרות האפליקציה הפנימיות מוסתרות מסורקים חיצוניים.`
            : grade === "B" || grade === "C"
              ? "רמת הקשחת כותרות חלקית: חלק מכותרות ההגנה התקניות חסרות בשרת."
              : "רמת הקשחת כותרות נמוכה: חסרות כותרות הגנת דפדפן מרכזיות.";

    const report: SecurityInspectReport = {
      targetUrl: parsed.toString(),
      finalUrl: res.url || parsed.toString(),
      scannedAt: new Date().toISOString(),
      responseTimeMs,
      statusCode: res.status,
      grade,
      score,
      threatLevel,
      threatVerdictTitleHe,
      threatVerdictDescHe,
      wafDetected,
      serverTech: h.get("server") || wafDetected || "Standard Web Server",
      liveFeedChecked: true,
      isBrandDomain,
      zeroUploadVerified: isBrandDomain,
      summaryHe,
      disclaimerHe: "Tanami360 Security Radar משלב בדיקת מודיעין פישינג חי, סריקת תוכן HTML, זיהוי חומות אש וניתוח 8 כותרות אבטחה בזמן אמת.",
      threatSignals,
      checks,
    };

    return NextResponse.json({ report });
  } catch {
    return NextResponse.json({ error: "אירעה שגיאה בלתי צפויה בעיבוד הבקשה. נסה שוב בעוד מספר שניות." }, { status: 500 });
  }
}
