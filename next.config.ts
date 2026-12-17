import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async headers() {
    const cacheHeaders = [
      {
        key: "Cache-Control",
        value: "public, max-age=31536000, immutable",
      },
    ];
    return [
      { source: "/hero-img2/:path*", headers: cacheHeaders },
      { source: "/search2/:path*", headers: cacheHeaders },
      { source: "/images/:path*", headers: cacheHeaders },
      { source: "/search/:path*", headers: cacheHeaders },
      { source: "/hero-img/:path*", headers: cacheHeaders },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
