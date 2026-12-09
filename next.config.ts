import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // Spec §8: media ships as AVIF with explicit dimensions.
    formats: ["image/avif", "image/webp"],
    deviceSizes: [390, 640, 768, 1080, 1280, 1440, 1920],
    imageSizes: [72, 160, 240, 300, 360, 440, 600],
  },
};

export default nextConfig;
