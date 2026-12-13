import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typedRoutes: true,
  allowedDevOrigins: ["127.0.0.1"],
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), geolocation=(), microphone=()",
          },
        ],
      },
      ...["/private-preview/:path*", "/api/private-preview/:path*"].map(
        (source) => ({
          source,
          headers: [
            {
              key: "Cache-Control",
              value: "private, no-store, max-age=0, must-revalidate",
            },
            { key: "CDN-Cache-Control", value: "no-store" },
            { key: "Vercel-CDN-Cache-Control", value: "no-store" },
            { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
            { key: "Referrer-Policy", value: "no-referrer" },
          ],
        }),
      ),
    ];
  },
};

export default nextConfig;
