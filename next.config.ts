import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: '.next-build',
  allowedDevOrigins: ["192.168.79.18"],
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
};

export default nextConfig;
