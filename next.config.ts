import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // the middleware drops trailing slashes itself, so an old WordPress address
  // such as /dosf/ redirects to its final page in one hop, not via /dosf
  skipTrailingSlashRedirect: true,
  images: { formats: ["image/avif", "image/webp"] },
  // job applications carry a resume of up to 4 MB (the default limit is 1 MB)
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
};

export default nextConfig;
