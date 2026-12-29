import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");

  const cspHeader = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'self'",
    "form-action 'self'",
    "upgrade-insecure-requests",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://googletagmanager.com https://google-analytics.com`,
    "style-src 'self' 'unsafe-inline' https://googleapis.com",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data: https: https://gstatic.com",
    "connect-src 'self' https://*.supabase.co https://google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.basescan.org https://*.etherscan.io https://*.polygonscan.com https://base.org https://base.org https://llamarpc.com https://cloudflare-eth.com https://walletconnect.com https://*.walletconnect.com wss://*.walletconnect.com https://*.walletconnect.org wss://*.walletconnect.org https://walletconnect.com https://walletconnect.org",
    "worker-src 'self' blob:",
    "media-src 'self' blob:",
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
  response.headers.delete("access-control-allow-origin");
  response.headers.delete("Access-Control-Allow-Origin");

  const origin = request.headers.get("origin");
  const allowedOrigins = [
    "https://tanami360.com",
    "https://tanami360.com",
    "https://tanami360.com",
  ];
  if (origin && allowedOrigins.includes(origin)) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Vary", "Origin");
  }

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