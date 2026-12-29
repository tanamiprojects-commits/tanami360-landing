import fs from "node:fs";
import path from "node:path";

const BASE_URL = process.env.AUDIT_BASE_URL || "https://www.tanami360.com";
const BACKUP_DIR = "D:\\GIBUI.MUTAG";

async function discoverRoutes() {
  try {
    const res = await fetch(`${BASE_URL}/sitemap.xml`);
    if (res.ok) {
      const xml = await res.text();
      const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/gi)].map((m) => m[1].trim());
      if (locs.length > 0) {
        return Array.from(new Set(locs.map((u) => new URL(u).pathname || "/")));
      }
    }
  } catch {}
  return ["/", "/tools", "/tools/security-radar", "/tools/quality-radar", "/smartform", "/proofcraft", "/flow", "/pricing", "/dashboard", "/about", "/contact", "/legal"];
}

async function run() {
  let playwright;
  try {
    playwright = await import("playwright");
  } catch {
    console.error("[!] Playwright not installed. Run: npm install -D playwright && npx playwright install chromium");
    process.exit(1);
  }

  const routes = await discoverRoutes();
  console.log(`\n=== Tanami360 Real Chromium E2E Audit (${routes.length} routes) ===\n`);

  const browser = await playwright.chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const results = [];

  for (const route of routes) {
    const page = await context.newPage();
    const cspViolations = [];
    const pageErrors = [];

    page.on("console", (msg) => {
      if (msg.type() === "error" && msg.text().includes("Content Security Policy")) {
        cspViolations.push(msg.text());
      }
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));

    const target = `${BASE_URL}${route}`;
    const start = Date.now();
    let status = 0;
    try {
      const resp = await page.goto(target, { waitUntil: "networkidle", timeout: 20000 });
      status = resp ? resp.status() : 0;
    } catch (e) {
      pageErrors.push(String(e));
    }
    const elapsedMs = Date.now() - start;
    const interactiveCount = await page.locator("a[href], button").count();
    const passed = status >= 200 && status < 400 && cspViolations.length === 0 && pageErrors.length === 0 && interactiveCount > 0;

    results.push({ route, status, elapsedMs, interactiveCount, cspViolations: cspViolations.length, pageErrors: pageErrors.length, passed });
    console.log(`${passed ? "[PASS]" : "[FAIL]"} ${route.padEnd(32)} HTTP:${status} | ${elapsedMs}ms | Interactive:${interactiveCount} | CSP_Err:${cspViolations.length}`);
    await page.close();
  }

  await browser.close();

  const summary = {
    auditedAt: new Date().toISOString(),
    baseUrl: BASE_URL,
    totalPages: results.length,
    passedPages: results.filter((r) => r.passed).length,
    failedPages: results.filter((r) => !r.passed).length,
    results,
  };

  if (fs.existsSync(BACKUP_DIR)) {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 16);
    const outFile = path.join(BACKUP_DIR, `Tanami360_Chromium_E2E_Proof_${stamp}.json`);
    fs.writeFileSync(outFile, JSON.stringify(summary, null, 2), "utf8");
    console.log(`\n[OK] Proof report saved to: ${outFile}`);
  }
}

run();