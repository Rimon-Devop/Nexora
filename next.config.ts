import type { NextConfig } from "next";

/**
 * GITHUB_PAGES=true builds a static export served from
 * https://rimon-devop.github.io/Nexora/ (see .github/workflows/pages.yml).
 * Pages has no image optimizer, so that build serves the source WebP files;
 * a normal `next build` keeps AVIF optimisation (spec §8).
 */
const githubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  ...(githubPages && { output: "export", basePath: "/Nexora", trailingSlash: true }),
  env: { NEXT_PUBLIC_BASE_PATH: githubPages ? "/Nexora" : "" },
  images: {
    unoptimized: githubPages,
    formats: ["image/avif", "image/webp"],
    deviceSizes: [390, 640, 768, 1080, 1280, 1440, 1920],
    imageSizes: [72, 160, 240, 300, 360, 440, 600],
  },
};

export default nextConfig;
