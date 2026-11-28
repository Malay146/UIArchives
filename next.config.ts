import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: false,

  // Always render <title>, description and canonical inside <head>. By default
  // dynamic pages stream metadata into <body> for most crawlers (Googlebot,
  // OAI-SearchBot, PerplexityBot), and non-JS crawlers then miss it.
  htmlLimitedBots: /.*/,

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
