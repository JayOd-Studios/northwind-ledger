/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  basePath: "/northwind-ledger",
  trailingSlash: true,
  agentRules: false,
  experimental: {
    agentUpgrade: false
  },
  images: {
    unoptimized: true
  }
};

export default nextConfig;
