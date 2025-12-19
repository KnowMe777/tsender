import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  distDir: "out",
  images: {
    unoptimized: true,
  },
  basePath: "",
  assetPrefix: "./",
  trailingSlash: true,

  turbopack: {},

  webpack(config) {
    config.module.rules.push({
      test: /node_modules[\\/].*?[\\/]test[\\/].*/,
      use: "ignore-loader",
    });

    return config;
  },
};

export default nextConfig;
