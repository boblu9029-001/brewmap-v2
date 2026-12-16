import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/coffee",
        destination: "/",
        permanent: false,
      },
      {
        source: "/coffee/:path*",
        destination: "/:path*",
        permanent: false,
      },
    ]
  },
}

export default nextConfig
