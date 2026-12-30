import type { NextConfig } from "next";

const cspHeader = "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self' https://meshulam.co.il https://meshulam.co.il https://stripe.com; upgrade-insecure-requests; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://googletagmanager.com https://google-analytics.com https://stripe.com; style-src 'self' 'unsafe-inline' https://googleapis.com; img-src 'self' data: blob: https:; font-src 'self' data: https: https://gstatic.com; frame-src 'self' https://meshulam.co.il https://meshulam.co.il https://stripe.com https://stripe.com https://walletconnect.com https://walletconnect.org; connect-src 'self' https://*.supabase.co https://google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://googletagmanager.com https://*.googletagmanager.com https://*.basescan.org https://*.etherscan.io https://*.polygonscan.com https://base.org https://llamarpc.com https://publicnode.com https://cloudflare-eth.com https://*.walletconnect.com wss://*.walletconnect.com https://*.walletconnect.org wss://*.walletconnect.org https://stripe.com https://meshulam.co.il https://meshulam.co.il https://openphish.com; worker-src 'self' blob:; media-src 'self' data: blob:";

const securityHeaders = [
  { key: "Content-Security-Policy", value: cspHeader },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "Vary", value: "Origin" },
];

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;