import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  rewrites: async () => {
    return {
      beforeFiles: [
        {
          source: "/api/:path*",
          destination: `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/:path*`,
        },
      ],
    };
  },
  webpack: (config, { dev }) => {
    if (dev) {
      // Prevent Windows/low-memory crashes from webpack's PackFileCacheStrategy.
      // This only affects dev; production builds keep their normal caching behavior.
      config.cache = false;
    }

    return config;
  },
};

export default nextConfig;
