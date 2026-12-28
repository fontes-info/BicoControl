import type { NextConfig } from "next";

// Site 100% estático: `next build` gera a pasta `out/`, que a Vercel publica direto.
const nextConfig: NextConfig = {
  output: "export",
  experimental: {
    agentFeedback: true,
  },
};

export default nextConfig;
