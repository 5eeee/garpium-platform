import type { NextConfig } from "next";
import path from "node:path";
import { getLanHostnames } from "./scripts/get-lan-hostnames.mjs";

const nextConfig: NextConfig = {
  reactCompiler: true,
  allowedDevOrigins: getLanHostnames(),
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
