import { slugify } from "../utils/slug.js";
import { toAbsoluteUrl } from "./site.js";

const STATIC_PAGES = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/kendaraan", priority: 0.9, changeFrequency: "weekly" },
  { path: "/area", priority: 0.8, changeFrequency: "weekly" },
  { path: "/tentang-kami", priority: 0.7, changeFrequency: "monthly" },
  { path: "/hubungi-kami", priority: 0.7, changeFrequency: "monthly" },
  { path: "/syarat-ketentuan", priority: 0.5, changeFrequency: "monthly" },
];

export function buildSitemapEntries({
  baseUrl,
  units = [],
  areaPages = [],
  articles = [],
  now = new Date(),
  staticPages = STATIC_PAGES,
} = {}) {
  const entries = [];
  const seen = new Set();
  for (const page of staticPages) {
    const url = toAbsoluteUrl(page.path, baseUrl);
    if (seen.has(url)) continue;
    seen.add(url);
    entries.push({
      url,
      lastModified: now,
      changeFrequency: page.changeFrequency || "monthly",
      priority: page.priority ?? 0.7,
    });
  }
  for (const unit of units || []) {
    if (!unit || unit.active === false || unit.active === 0) continue;
    const slug = String(unit.slug || "").trim() || slugify(unit.unit_name);
    if (!slug) continue;
    const url = toAbsoluteUrl(`/kendaraan/${slug}`, baseUrl);
    if (seen.has(url)) continue;
    seen.add(url);
    entries.push({
      url,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }
  for (const page of areaPages || []) {
    if (!page || page.status !== "published" || !page.client_confirmed) continue;
    const slug = String(page.slug || "").trim();
    if (!slug) continue;
    const url = toAbsoluteUrl(`/area/${slug}`, baseUrl);
    if (seen.has(url)) continue;
    seen.add(url);
    entries.push({
      url,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    });
  }
  for (const article of articles || []) {
    const slug = String(article?.slug || "").trim();
    if (!slug) continue;
    const url = toAbsoluteUrl(`/artikel/${slug}`, baseUrl);
    if (seen.has(url)) continue;
    seen.add(url);
    entries.push({
      url,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }
  return entries;
}
