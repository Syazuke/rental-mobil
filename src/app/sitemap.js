import { ARTICLES } from "@/lib/data/mockData";
import { getActiveUnits, getPublishedAreaPages } from "@/lib/server/publicData";
import { getSiteUrl } from "@/lib/seo/site";
import { buildSitemapEntries } from "@/lib/seo/sitemap";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  let units = [];
  let areaPages = [];
  try {
    [units, areaPages] = await Promise.all([
      getActiveUnits(),
      getPublishedAreaPages(),
    ]);
  } catch {
    units = [];
    areaPages = [];
  }
  return buildSitemapEntries({
    baseUrl: getSiteUrl(),
    units,
    areaPages,
    articles: ARTICLES,
    now: new Date(),
  });
}
