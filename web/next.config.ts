import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export → deploys to any static host (Cloudflare Pages) with no adapter.
  // The app fetches data client-side from the external API, so no server runtime is needed.
  output: "export",
  images: { unoptimized: true },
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
