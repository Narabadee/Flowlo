import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.pravatar.cc",
      },
      {
        protocol: "https",
        hostname: "api.dicebear.com",
      },
    ],
  },
  serverExternalPackages: ["@prisma/client"],
  turbopack: {
    resolveAlias: {
      "@prisma/client": "./node_modules/@prisma/client/default.js",
      ".prisma/client/default": "./node_modules/.prisma/client/default.js",
    },
  },
  experimental: {
    turbo: {
      resolveAlias: {
        "@prisma/client": "./node_modules/@prisma/client/default.js",
        ".prisma/client/default": "./node_modules/.prisma/client/default.js",
      },
    },
  },
};

export default nextConfig;
