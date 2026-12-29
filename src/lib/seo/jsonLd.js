import { toAbsoluteUrl } from "./site.js";

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

function positivePrice(value) {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? num : null;
}

export function buildAutoRentalSchema({ business = {}, siteUrl, image = "/images/hero-car.jpeg" } = {}) {
  const name = clean(business?.business_name);
  if (!name) return null;
  const schema = {
    "@context": "https://schema.org",
    "@type": "AutoRental",
    name,
    url: toAbsoluteUrl("/", siteUrl),
    image: toAbsoluteUrl(image, siteUrl),
  };
  const description = clean(business.description) || clean(business.subtitle);
  if (description) schema.description = description;
  const telephone = clean(business.phone) || clean(business.wa_number);
  if (telephone) schema.telephone = telephone;
  const email = clean(business.email);
  if (email) schema.email = email;
  const address = clean(business.address);
  if (address) schema.address = { "@type": "PostalAddress", streetAddress: address };
  const serviceArea = clean(business.service_area);
  if (serviceArea) {
    const areas = serviceArea
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    if (areas.length > 0) schema.areaServed = areas;
  }
  return schema;
}

export function buildVehicleProductSchema({ unit, business = {}, categoryName = "", siteUrl } = {}) {
  if (!unit) return null;
  const name = clean(unit.unit_name);
  if (!name) return null;
  const slug = clean(unit.slug) || clean(unit.unit_id);
  const url = toAbsoluteUrl(`/kendaraan/${slug}`, siteUrl);
  const rawImages = Array.isArray(unit.images) && unit.images.length > 0
    ? unit.images
    : [unit.image_url].filter(Boolean);
  const images = rawImages.map((item) => toAbsoluteUrl(item, siteUrl));
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    url,
    sku: clean(unit.unit_id),
  };
  const description = clean(unit.description);
  if (description) schema.description = description;
  if (images.length > 0) schema.image = images;
  const category = clean(categoryName);
  if (category) schema.category = category;
  const price = positivePrice(unit.price);
  if (price !== null) {
    const sellerName = clean(business?.business_name);
    const offer = {
      "@type": "Offer",
      price,
      priceCurrency: "IDR",
      url,
    };
    if (sellerName) offer.seller = { "@type": "AutoRental", name: sellerName };
    schema.offers = offer;
  }
  return schema;
}

export function buildBreadcrumbSchema(items = [], siteUrl) {
  const valid = (items || []).filter((item) => clean(item?.name) && clean(item?.path));
  if (valid.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: valid.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: clean(item.name),
      item: toAbsoluteUrl(item.path, siteUrl),
    })),
  };
}

export function buildAreaPageSchema({ page, business = {}, siteUrl } = {}) {
  const title = clean(page?.title);
  const slug = clean(page?.slug);
  if (!title || !slug) return null;
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: title,
    url: toAbsoluteUrl(`/area/${slug}`, siteUrl),
  };
  const serviceType = clean(page?.service_label);
  if (serviceType) schema.serviceType = serviceType;
  const areaServed = clean(page?.area_name);
  if (areaServed) schema.areaServed = areaServed;
  const description =
    clean(page?.meta_description) || clean(page?.intro) || clean(page?.unique_info);
  if (description) schema.description = description;
  const providerName = clean(business?.business_name);
  if (providerName) {
    schema.provider = { "@type": "AutoRental", name: providerName };
  }
  return schema;
}

export function buildFaqSchema(faqs = []) {
  const valid = (faqs || [])
    .filter((item) => clean(item?.q) && clean(item?.a))
    .map((item) => ({
      "@type": "Question",
      name: clean(item.q),
      acceptedAnswer: { "@type": "Answer", text: clean(item.a) },
    }));
  if (valid.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: valid,
  };
}
