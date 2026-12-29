import { getSiteUrl } from "@/lib/seo/site";

export default function robots() {
  const baseUrl = getSiteUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/admin/login"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
