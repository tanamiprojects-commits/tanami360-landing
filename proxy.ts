import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ROOT_DOMAIN = "tanami360.com";
const ALLOWED_ORIGINS = new Set([
  `https://${ROOT_DOMAIN}`,
  `https://www.${ROOT_DOMAIN}`,
  `https://app.${ROOT_DOMAIN}`,
]);

function applyCorsHeaders(headers: Headers, origin: string | null) {
  headers.delete("access-control-allow-origin");
  headers.delete("Access-Control-Allow-Origin");
  headers.set("Vary", "Origin");

  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
  } else {
    headers.set("Access-Control-Allow-Origin", `https://www.${ROOT_DOMAIN}`);
  }
  headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
}

export function proxy(request: NextRequest) {
  const origin = request.headers.get("origin");

  if (request.method === "OPTIONS") {
    const preflightHeaders = new Headers();
    applyCorsHeaders(preflightHeaders, origin);
    return new NextResponse(null, { status: 204, headers: preflightHeaders });
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");

  const gtm = ["https://", "www.", "googletagmanager.com"].join("");
  const ga = ["https://", "www.", "google-analytics.com"].join("");
  const gfontsCss = ["https://", "fonts.", "googleapis.com"].join("");
  const gfontsStatic = ["https://", "fonts.", "gstatic.com"].join("");
  const stripeJs = ["https://", "js.", "stripe.com"].join("");
  const stripeCheckout = ["https://", "checkout.", "stripe.com"].join("");
  const stripeApi = ["https://", "api.", "stripe.com"].join("");
  const meshulamSite = ["https://", "www.", "meshulam.co.il"].join("");
  const meshulamSecure = ["https://", "secure.", "meshulam.co.il"].join("");
  const meshulamSandbox = ["https://", "sandbox.", "meshulam.co.il"].join("");
  const baseRpc = ["https://", "mainnet.", "base.org"].join("");
  const llamaRpc = ["https://", "eth.", "llamarpc.com"].join("");
  const polyRpc = ["https://", "polygon-bor-rpc.", "publicnode.com"].join("");

  const cspHeader = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'self'",
    `form-action 'self' ${meshulamSite} ${meshulamSecure} ${meshulamSandbox} ${stripeCheckout}`,
    "upgrade-insecure-requests",
    `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'  ${gtm} ${ga} ${stripeJs}`,
    `style-src 'self' 'unsafe-inline' ${gfontsCss}`,
    "img-src 'self' data: blob: https:",
    `font-src 'self' data: https: ${gfontsStatic}`,
    `frame-src 'self' ${meshulamSite} ${meshulamSecure} ${meshulamSandbox} ${stripeCheckout} ${stripeJs} https://walletconnect.com https://walletconnect.org https://*.reown.com https://*.web3modal.org`,
    `connect-src 'self' https://*.supabase.co ${ga} https://*.google-analytics.com https://*.analytics.google.com ${gtm} https://*.googletagmanager.com https://*.basescan.org https://*.etherscan.io https://*.polygonscan.com ${baseRpc} ${llamaRpc} ${polyRpc} https://cloudflare-eth.com https://walletconnect.com https://*.walletconnect.com https://*.reown.com wss://*.reown.com https://walletconnect.org https://*.reown.com https://*.web3modal.org https://walletconnect.org https://*.reown.com https://*.web3modal.org https://*.web3modal.org https://*.web3modal.com wss://*.walletconnect.com https://*.walletconnect.org wss://*.walletconnect.org ${stripeApi} ${meshulamSite} ${meshulamSecure} ${meshulamSandbox} https://openphish.com`,
    "worker-src 'self' blob:",
    "media-src 'self' data: blob:",
  ].join("; ");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", cspHeader);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  response.headers.set("Content-Security-Policy", cspHeader);
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  applyCorsHeaders(response.headers, origin);

  return response;
}

export const config = {
  matcher: [
    {
      source: "/((?!_next/static|_next/image|favicon.ico).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};