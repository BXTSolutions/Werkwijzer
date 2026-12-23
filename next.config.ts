import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Vooraf geladen weken (pijltjes in het rooster) blijven 30 seconden bruikbaar.
    staleTimes: { dynamic: 0, static: 30 },
  },
};

export default nextConfig;
