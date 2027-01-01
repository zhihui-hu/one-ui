import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

// one value per build, compiled into the bundle and served as app-version.json; next dev evaluates this file more than once, so keep the first
process.env.NEXT_PUBLIC_BUILD_TIME ??= new Date().toISOString();

export default function nextConfig(phase: string): NextConfig {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;

  return {
    ...(isDev ? {} : { output: "export" }),
    images: { unoptimized: true },
    allowedDevOrigins: ["localhost", "127.0.0.1"],
    ...(isDev
      ? {
          // mirror worker/index.ts unprefixed default-locale routing in next dev
          async rewrites() {
            return {
              beforeFiles: [
                { source: "/favicon.ico", destination: "/favicon.png" },
                { source: "/", destination: "/en" },
                {
                  source:
                    "/:path((?!en(?:/|$)|zh(?:/|$)|_next(?:/|$)|api(?:/|$)|r(?:/|$)|robots\\.txt$|sitemap\\.xml$|llms\\.txt$|app-version\\.json$|.*\\.[^/]+$).*)",
                  destination: "/en/:path",
                },
              ],
            };
          },
        }
      : {}),
  };
}
