import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  async headers() {
    return [
      {
        // The model character's font (phase 16): public/fonts/ holds a built
        // slice set that never changes in place — a new build is a new
        // folder (scripts/build-free-hk-kai.py) — so the browser may keep
        // every slice for good, and the Sheet preview shows the right glyphs
        // without a flash on the second visit.
        source: "/fonts/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
};

export default nextConfig;
