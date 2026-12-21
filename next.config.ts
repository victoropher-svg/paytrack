import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Firebase App Hosting turns image optimization off unless this is set.
    unoptimized: false,
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io", pathname: "/images/**" }],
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
