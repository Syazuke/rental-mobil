export default function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return [
    { url: `${baseUrl}/`, lastModified: new Date(), priority: 1.0 },
    { url: `${baseUrl}/kendaraan`, lastModified: new Date(), priority: 0.9 },
    { url: `${baseUrl}/booking`, lastModified: new Date(), priority: 0.8 },
    { url: `${baseUrl}/tentang-kami`, lastModified: new Date(), priority: 0.7 },
    { url: `${baseUrl}/hubungi-kami`, lastModified: new Date(), priority: 0.7 },
  ];
}
