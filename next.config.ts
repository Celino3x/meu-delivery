import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@prisma/client", ".prisma/client", "pg"],
  allowedDevOrigins: ['192.168.0.172'], // substitua pelo IP real da sua máquina
};

export default nextConfig;