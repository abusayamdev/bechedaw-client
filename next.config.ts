import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    // Foundation showcase fixtures only. Listing photos will come from the
    // approved storage host (system architecture §8) — add its domain here
    // when that decision lands; never widen to "**".
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      // ImgBB uploads (category/listing images via /api/v1/uploads/images)
      { protocol: "https", hostname: "i.ibb.co" },
      { protocol: "https", hostname: "picsum.photos" },
    ],
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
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
