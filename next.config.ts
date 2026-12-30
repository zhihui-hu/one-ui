import type { NextConfig } from "next";

// one value per build, compiled into the bundle and served as app-version.json; next dev evaluates this file more than once, so keep the first
process.env.NEXT_PUBLIC_BUILD_TIME ??= new Date().toISOString();

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
