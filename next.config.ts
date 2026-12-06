import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static portfolio: `next build` emits `out/`, which Cloudflare Workers
  // Static Assets serves via `wrangler.jsonc`. Security headers live in `public/_headers`.
  output: "export",
  transpilePackages: ["three", "@react-three/drei"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    // The static export has no Next.js image server; assets are pre-optimized.
    unoptimized: true,
  },
};

export default nextConfig;
