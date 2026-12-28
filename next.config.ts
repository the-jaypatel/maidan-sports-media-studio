import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ["sharp", "googleapis"],
  outputFileTracingIncludes: {
    "/**": [
      "./sports_fixtures.csv",
      "./aiml_sports_fixtures.csv",
      "./overall_sports_schedule.csv",
      "./cultural_schedule.csv",
    ],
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
