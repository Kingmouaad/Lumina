import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  agentRules: false,
  experimental: {
    // One photo of 1 MB (src/lib/limits.ts) plus the form around it.
    serverActions: { bodySizeLimit: "1.5mb" },
  },
  images: {
    localPatterns: [{ pathname: "/media/**", search: "" }],
    minimumCacheTTL: 31 * 24 * 60 * 60, // a photo key never gets new content
  },
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  // Addresses from the first version of the site.
  redirects: async () => [
    { source: "/category", has: [{ type: "query", key: "c", value: "(?<topic>[a-z]+)" }], destination: "/stories/:topic", permanent: true },
    { source: "/category", destination: "/stories", permanent: true },
    { source: "/contact", destination: "/help", permanent: true },
    { source: "/auth/login", destination: "/sign-in", permanent: true },
    { source: "/login", destination: "/sign-in", permanent: true },
    { source: "/auth/sign-up", destination: "/sign-up", permanent: true },
    { source: "/signup", destination: "/sign-up", permanent: true },
  ],
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    },
  ],
};

export default nextConfig;
