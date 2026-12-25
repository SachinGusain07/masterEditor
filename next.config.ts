import type { NextConfig } from "next";
const google =
  process.env.NEXT_PUBLIC_GA_ID ||
  process.env.NEXT_PUBLIC_ADSENSE_ENABLED === "true";
const config: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  async redirects() {
    return [
      {
        source: "/photo-editor",
        destination: "/image/photo-editor",
        permanent: true,
      },
      {
        source: "/remove-background",
        destination: "/bgremover",
        permanent: true,
      },
      { source: "/pdf-editor", destination: "/pdf/editor", permanent: true },
      {
        source: "/image/remove-background",
        destination: "/bgremover",
        permanent: true,
      },
      {
        source: "/mastereditor",
        destination: "/master-editor",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            value:
              "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; worker-src 'self' blob:; script-src 'self' 'wasm-unsafe-eval' 'unsafe-inline' " +
              (process.env.NODE_ENV === "development" ? "'unsafe-eval' " : "") +
              (google
                ? "https://www.googletagmanager.com https://*.googlesyndication.com https://*.doubleclick.net https://fundingchoicesmessages.google.com https://*.googleadservices.com https://www.google.com https://www.gstatic.com"
                : ""),
          },
        ],
      },
    ];
  },
};
export default config;
