import type { NextConfig } from "next";
// GA4 domains are allowed only when a measurement ID is configured,
// so the CSP stays tight until Rishi adds NEXT_PUBLIC_GA_MEASUREMENT_ID.
const ga = Boolean(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID);
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${ga ? " https://www.googletagmanager.com" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  `connect-src 'self' https://*.supabase.co${ga ? " https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com" : ""}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Content-Security-Policy", value: csp },
];
const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Hashed Next.js assets: cache forever (filename changes on deploy).
      {
        source: "/_next/static/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      // Public images/icons: 30 days, revalidate in background.
      {
        source: "/:file(.*\\.(?:png|jpg|jpeg|svg|webp|ico))",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
      },
      // llms.txt + IndexNow key: short cache so updates show quickly.
      {
        source: "/:file(.*\\.txt)",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" }],
      },
    ];
  },
};
export default nextConfig;
