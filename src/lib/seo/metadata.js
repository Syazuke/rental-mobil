import { toAbsoluteUrl } from "./site.js";

const DEFAULT_IMAGE = "/images/hero-car.jpeg";

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function buildPageMetadata({
  title,
  description,
  path = "/",
  siteName = "",
  image = DEFAULT_IMAGE,
  imageAlt = "",
  type = "website",
  baseUrl,
} = {}) {
  const resolvedTitle = clean(title) || clean(siteName) || "Sewa Mobil & Motor Tasikmalaya";
  const resolvedDescription = clean(description);
  const canonical = toAbsoluteUrl(path, baseUrl);
  const imageUrl = toAbsoluteUrl(image || DEFAULT_IMAGE, baseUrl);
  const resolvedImageAlt = clean(imageAlt) || resolvedTitle;
  const openGraph = {
    title: resolvedTitle,
    url: canonical,
    locale: "id_ID",
    type,
    images: [{ url: imageUrl, alt: resolvedImageAlt }],
  };
  if (resolvedDescription) openGraph.description = resolvedDescription;
  if (clean(siteName)) openGraph.siteName = clean(siteName);
  const twitter = {
    card: "summary_large_image",
    title: resolvedTitle,
    images: [imageUrl],
  };
  if (resolvedDescription) twitter.description = resolvedDescription;
  return {
    title: resolvedTitle,
    ...(resolvedDescription ? { description: resolvedDescription } : {}),
    alternates: { canonical },
    openGraph,
    twitter,
  };
}
