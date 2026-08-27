/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    instrumentationHook: false,
    serverComponentsExternalPackages: ["mongoose", "@google/generative-ai"],
  },
};

module.exports = nextConfig;
