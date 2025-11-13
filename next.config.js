/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Enable environment variables
  env: {
    NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL,
  },
}

module.exports = nextConfig

