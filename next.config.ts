import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // `radix-ui` is a barrel of every primitive; without this a page can pull in all of them.
    optimizePackageImports: ["radix-ui"],
  },
};

export default nextConfig;
