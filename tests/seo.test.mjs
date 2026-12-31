import test from "node:test";
import assert from "node:assert/strict";
import { normalizeSiteUrl, toAbsoluteUrl } from "../src/lib/seo/site.js";
import { buildPageMetadata } from "../src/lib/seo/metadata.js";
import {
  buildAreaPageSchema,
  buildAutoRentalSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildVehicleProductSchema,
} from "../src/lib/seo/jsonLd.js";
import { buildSitemapEntries } from "../src/lib/seo/sitemap.js";
import { normalizeWhatsAppNumber } from "../src/lib/utils/whatsapp.js";

const baseUrl = "https://rental.example.com";

test("menormalkan URL situs dan URL absolut", () => {
  assert.equal(normalizeSiteUrl("https://rental.example.com/"), "https://rental.example.com");
  assert.equal(normalizeSiteUrl("https://rental.example.com/path/"), "https://rental.example.com/path");
  assert.equal(normalizeSiteUrl(""), "http://localhost:3000");
  assert.equal(normalizeSiteUrl("bukan url"), "http://localhost:3000");
  assert.equal(toAbsoluteUrl("/kendaraan/honda-brio", baseUrl), "https://rental.example.com/kendaraan/honda-brio");
  assert.equal(toAbsoluteUrl("https://cdn.example.com/a.jpg", baseUrl), "https://cdn.example.com/a.jpg");
});

test("menyusun metadata dengan canonical dan Open Graph bahasa Indonesia", () => {
  const meta = buildPageMetadata({
    title: "Sewa Honda Brio Tasikmalaya",
    description: "Sewa Honda Brio manual untuk perjalanan harian.",
    path: "/kendaraan/honda-brio",
    siteName: "cv.arshakarentcar",
    image: "/images/units/honda-brio.webp",
    imageAlt: "Honda Brio",
    baseUrl,
  });

  assert.equal(meta.title, "Sewa Honda Brio Tasikmalaya");
  assert.equal(meta.description, "Sewa Honda Brio manual untuk perjalanan harian.");
  assert.equal(meta.alternates.canonical, "https://rental.example.com/kendaraan/honda-brio");
  assert.equal(meta.openGraph.url, "https://rental.example.com/kendaraan/honda-brio");
  assert.equal(meta.openGraph.locale, "id_ID");
  assert.equal(meta.openGraph.siteName, "cv.arshakarentcar");
  assert.equal(meta.openGraph.images[0].url, "https://rental.example.com/images/units/honda-brio.webp");
  assert.equal(meta.openGraph.images[0].alt, "Honda Brio");
  assert.equal(meta.twitter.card, "summary_large_image");
});

test("menyusun schema AutoRental hanya dari data bisnis yang tersedia", () => {
  const schema = buildAutoRentalSchema({
    business: {
      business_name: "cv.arshakarentcar",
      description: "Sewa mobil dan motor.",
      phone: "6287765656399",
      email: "halo@arshakarentcar.id",
      address: "Singaparna, Tasikmalaya",
      service_area: "Tasikmalaya, Ciamis, Garut",
      bank_account: "",
    },
    siteUrl: baseUrl,
  });

  assert.equal(schema["@type"], "AutoRental");
  assert.equal(schema.name, "cv.arshakarentcar");
  assert.equal(schema.url, "https://rental.example.com/");
  assert.equal(schema.telephone, "6287765656399");
  assert.equal(schema.email, "halo@arshakarentcar.id");
  assert.equal(schema.address.streetAddress, "Singaparna, Tasikmalaya");
  assert.deepEqual(schema.areaServed, ["Tasikmalaya", "Ciamis", "Garut"]);
  assert.equal("aggregateRating" in schema, false);
  assert.equal("priceRange" in schema, false);
  assert.equal(buildAutoRentalSchema({ business: {}, siteUrl: baseUrl }), null);
});

test("menyusun schema Product dan Offer hanya jika harga valid", () => {
  const unit = {
    unit_id: "UNT-010",
    slug: "honda-brio",
    unit_name: "Honda Brio",
    description: "Honda Brio tersedia untuk disewa.",
    image_url: "/images/units/honda-brio.webp",
    images: ["/images/units/honda-brio.webp"],
    price: 300000,
  };
  const schema = buildVehicleProductSchema({
    unit,
    business: { business_name: "cv.arshakarentcar" },
    categoryName: "Hatchback",
    siteUrl: baseUrl,
  });

  assert.equal(schema["@type"], "Product");
  assert.equal(schema.name, "Honda Brio");
  assert.equal(schema.sku, "UNT-010");
  assert.equal(schema.url, "https://rental.example.com/kendaraan/honda-brio");
  assert.equal(schema.category, "Hatchback");
  assert.equal(schema.image[0], "https://rental.example.com/images/units/honda-brio.webp");
  assert.equal(schema.offers["@type"], "Offer");
  assert.equal(schema.offers.price, 300000);
  assert.equal(schema.offers.priceCurrency, "IDR");

  const zeroPrice = buildVehicleProductSchema({
    unit: { ...unit, price: 0 },
    business: { business_name: "cv.arshakarentcar" },
    categoryName: "Hatchback",
    siteUrl: baseUrl,
  });
  assert.equal("offers" in zeroPrice, false);

  const emptyPrice = buildVehicleProductSchema({
    unit: { ...unit, price: null },
    business: { business_name: "cv.arshakarentcar" },
    categoryName: "Hatchback",
    siteUrl: baseUrl,
  });
  assert.equal("offers" in emptyPrice, false);
});

test("menyusun BreadcrumbList dan FAQPage dari data yang tampil", () => {
  const breadcrumb = buildBreadcrumbSchema(
    [
      { name: "Beranda", path: "/" },
      { name: "Kendaraan", path: "/kendaraan" },
      { name: "Honda Brio", path: "/kendaraan/honda-brio" },
    ],
    baseUrl,
  );
  assert.equal(breadcrumb["@type"], "BreadcrumbList");
  assert.equal(breadcrumb.itemListElement.length, 3);
  assert.equal(breadcrumb.itemListElement[2].position, 3);
  assert.equal(breadcrumb.itemListElement[2].item, "https://rental.example.com/kendaraan/honda-brio");

  const faq = buildFaqSchema([
    { q: "Apakah bisa lepas kunci?", a: "Bisa dengan KTP dan SIM aktif." },
    { q: "", a: "Tidak ditampilkan." },
  ]);
  assert.equal(faq["@type"], "FAQPage");
  assert.equal(faq.mainEntity.length, 1);
  assert.equal(faq.mainEntity[0].acceptedAnswer.text, "Bisa dengan KTP dan SIM aktif.");
  assert.equal(buildFaqSchema([]), null);
});

test("menyusun schema Service halaman area hanya dari data halaman", () => {
  const schema = buildAreaPageSchema({
    page: {
      slug: "sewa-mobil-tasikmalaya",
      title: "Sewa Mobil Tasikmalaya",
      meta_description: "Sewa mobil di Tasikmalaya dengan konfirmasi admin.",
      service_label: "Sewa Mobil",
      area_name: "Tasikmalaya",
    },
    business: { business_name: "cv.arshakarentcar" },
    siteUrl: baseUrl,
  });
  assert.equal(schema["@type"], "Service");
  assert.equal(schema.name, "Sewa Mobil Tasikmalaya");
  assert.equal(schema.url, "https://rental.example.com/area/sewa-mobil-tasikmalaya");
  assert.equal(schema.serviceType, "Sewa Mobil");
  assert.equal(schema.areaServed, "Tasikmalaya");
  assert.equal(schema.provider["@type"], "AutoRental");
  assert.equal(schema.provider.name, "cv.arshakarentcar");
  assert.equal(buildAreaPageSchema({ page: {}, siteUrl: baseUrl }), null);
});

test("menormalkan nomor WhatsApp ke format internasional", () => {
  assert.equal(normalizeWhatsAppNumber("081313355386"), "6281313355386");
  assert.equal(normalizeWhatsAppNumber("6281313355386"), "6281313355386");
  assert.equal(normalizeWhatsAppNumber("+62 813-1335-5386"), "6281313355386");
  assert.equal(normalizeWhatsAppNumber(""), "");
});

test("membuat sitemap tanpa /booking dan dengan unit aktif", () => {
  const now = new Date("2026-12-29T00:00:00.000Z");
  const entries = buildSitemapEntries({
    baseUrl,
    now,
    units: [
      { unit_id: "UNT-010", unit_name: "Honda Brio", slug: "honda-brio", active: true },
      { unit_id: "UNT-019", unit_name: "Honda Beat", slug: "", active: true },
      { unit_id: "UNT-001", unit_name: "Nonaktif", slug: "nonaktif", active: false },
    ],
  });
  const urls = entries.map((entry) => entry.url);

  assert.equal(urls.includes("https://rental.example.com/booking"), false);
  assert.equal(urls.includes("https://rental.example.com/"), true);
  assert.equal(urls.includes("https://rental.example.com/kendaraan"), true);
  assert.equal(urls.includes("https://rental.example.com/kendaraan/honda-brio"), true);
  assert.equal(urls.includes("https://rental.example.com/kendaraan/honda-beat"), true);
  assert.equal(urls.includes("https://rental.example.com/kendaraan/nonaktif"), false);
  assert.equal(new Set(urls).size, urls.length);
});

test("sitemap hanya memasukkan area yang terbit dan terkonfirmasi", () => {
  const entries = buildSitemapEntries({
    baseUrl,
    now: new Date("2026-12-29T00:00:00.000Z"),
    areaPages: [
      {
        slug: "sewa-mobil-tasikmalaya",
        status: "published",
        client_confirmed: true,
      },
      {
        slug: "sewa-motor-tasikmalaya",
        status: "published",
        client_confirmed: false,
      },
      {
        slug: "sewa-mobil-ciamis",
        status: "draft",
        client_confirmed: true,
      },
    ],
  });
  const urls = entries.map((entry) => entry.url);
  assert.equal(urls.includes("https://rental.example.com/area"), false);
  assert.equal(urls.includes("https://rental.example.com/area/sewa-mobil-tasikmalaya"), true);
  assert.equal(urls.includes("https://rental.example.com/area/sewa-motor-tasikmalaya"), false);
  assert.equal(urls.includes("https://rental.example.com/area/sewa-mobil-ciamis"), false);
});
