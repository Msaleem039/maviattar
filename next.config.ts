/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  serverExternalPackages: ["mongoose", "bcryptjs", "cloudinary", "stripe", "nodemailer", "ejs", "jsonwebtoken"],
  outputFileTracingIncludes: {
    "/api/order/place": ["./server/template/email/**/*"],
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "static.webx.pk" },
    ],
  },
};

export default nextConfig;