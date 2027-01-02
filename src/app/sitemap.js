import { ARTICLES } from "@/lib/data/mockData";
import { getActiveUnits } from "@/lib/server/publicData";
import { getSiteUrl } from "@/lib/seo/site";
import { buildSitemapEntries } from "@/lib/seo/sitemap";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  let units = [];
  try {
    units = await getActiveUnits();
  } catch {
    units = [];
  }
  return buildSitemapEntries({
    baseUrl: getSiteUrl(),
    units,
    articles: ARTICLES,
    now: new Date(),
  });
}
