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

  const cspHeader = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'self'",
    "form-action 'self'",
    "upgrade-insecure-requests",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'wasm-unsafe-eval' https://googletagmanager.com https://googletagmanager.com https://google-analytics.com https://google-analytics.com`,
    "style-src 'self' 'unsafe-inline' https://googleapis.com",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data: https: https://gstatic.com",
    "connect-src 'self' https://*.supabase.co https://google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.basescan.org https://*.etherscan.io https://*.polygonscan.com https://base.org https://llamarpc.com https://cloudflare-eth.com https://walletconnect.com https://*.walletconnect.com wss://*.walletconnect.com https://*.walletconnect.org wss://*.walletconnect.org https://walletconnect.org https://openphish.com",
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