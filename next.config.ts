import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // スマホ実機で手元のサーバーを開くとき用（例: DEV_ORIGINS=192.168.0.10 npm run dev）。普段は空
  allowedDevOrigins: process.env.DEV_ORIGINS?.split(",") ?? [],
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
};

export default nextConfig;
