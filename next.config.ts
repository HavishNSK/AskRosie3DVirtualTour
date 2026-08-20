import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "dam.aweoffice.org" },
      { protocol: "https", hostname: "crystalbridges.org" },
      { protocol: "https", hostname: "collection.crystalbridges.org" },
    ],
  },
};

export default nextConfig;
