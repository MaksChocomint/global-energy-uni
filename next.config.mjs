/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**", // Разрешить любой хост
      },
      {
        protocol: "http",
        hostname: "**", // Разрешить любой хост
      },
    ],
  },
};

export default nextConfig;
