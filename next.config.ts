import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keeps links to the old one-file demo working
  async redirects() {
    return [{ source: "/demo/restaurant.html", destination: "/demo/restaurant", permanent: true }];
  },
};

export default nextConfig;
