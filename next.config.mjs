const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const blobUrl = process.env.BLOB_PUBLIC_URL?.replace(/\/+$/, "");

const nextConfig = {
  // Foto unggahan disimpan di Vercel Blob tetapi tetap beralamat /uploads/...
  async rewrites() {
    return blobUrl ? [{ source: "/uploads/:path*", destination: `${blobUrl}/uploads/:path*` }] : [];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
