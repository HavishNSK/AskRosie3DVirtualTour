import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: path.dirname(fileURLToPath(import.meta.url)),
  eslint: { ignoreDuringBuilds: true },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "dam.aweoffice.org" },
      { protocol: "https", hostname: "crystalbridges.org" },
      { protocol: "https", hostname: "collection.crystalbridges.org" },
    ],
  },
};

export default nextConfig;
