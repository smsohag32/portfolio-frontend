import type { NextConfig } from "next";
import { IMAGE_HOSTS } from "./src/lib/image-hosts";

const nextConfig: NextConfig = {
   poweredByHeader: false,
   // Lets a production build run alongside `next dev` (e.g. NEXT_DIST_DIR=.next-build).
   distDir: process.env.NEXT_DIST_DIR || ".next",
   images: {
      formats: ["image/avif", "image/webp"],
      remotePatterns: IMAGE_HOSTS.map((hostname) => ({
         protocol: "https" as const,
         hostname,
         pathname: "/**",
      })),
   },
   experimental: {
      optimizePackageImports: ["lucide-react"],
   },
};

export default nextConfig;
