import type { NextConfig } from "next";

const cspHeader = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: https://unpkg.com",
  "worker-src 'self' blob: https://unpkg.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data: https:",
  "connect-src 'self' blob: https://*.supabase.co https://stripe.com https://unpkg.com",
  "media-src 'self' blob: data:",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/catalog", destination: "/tools", permanent: true },
      { source: "/donate", destination: "/pricing", permanent: true },
      { source: "/studio", destination: "/about", permanent: true },
      { source: "/studio/:path*", destination: "/about", permanent: true },
      { source: "/faq", destination: "/about#faq", permanent: true },
      { source: "/demo", destination: "/tools", permanent: true },
      { source: "/contact", destination: "/#studio-services", permanent: true },
      { source: "/accessibility", destination: "/legal#accessibility", permanent: true },
      { source: "/how-it-works", destination: "/about#faq", permanent: true },
      { source: "/refunds", destination: "/legal#cancellation", permanent: true },
      { source: "/documents-retention", destination: "/legal#privacy", permanent: true },
      { source: "/affiliate", destination: "/proofcraft", permanent: true },
      { source: "/cv", destination: "/smartform", permanent: true },
      { source: "/upload", destination: "/smartform", permanent: true },
      { source: "/rights", destination: "/smartform", permanent: true },
      { source: "/projects", destination: "/about", permanent: true },
      {
        source: "/:path*",
        has: [{ type: "host", value: "studio.tanami360.com" }],
        destination: "https://https://https://tanami360.com*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "forms.tanami360.com" }],
        destination: "https://https://https://tanami360.com*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "app.tanami360.com" }],
        destination: "https://www.tanami360.com",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: cspHeader },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;