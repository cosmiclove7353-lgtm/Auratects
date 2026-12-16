import type { NextConfig } from "next";

/**
 * Set STATIC_EXPORT=1 to produce a fully static site in /out
 * (used for the hosted preview). Regular `npm run build && npm start`
 * works without it.
 */

const isExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(isExport ? { output: "export" as const, trailingSlash: true } : {}),
  images: { unoptimized: true },
  reactStrictMode: true,
  devIndicators: false,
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