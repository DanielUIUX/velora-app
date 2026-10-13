import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {qualities:[75,100]},
  allowedDevOrigins: [
    "10.240.161.166",
  ],
};

export default nextConfig;