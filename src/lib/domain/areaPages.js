import { slugify } from "../utils/slug.js";
import { isLocalImagePath } from "./images.js";

export const AREA_UNIT_GROUPS = ["all", "mobil", "motor"];
export const AREA_STATUSES = ["draft", "published"];
export const AREA_LIMITS = {
  uniqueInfoMin: 80,
  uniqueInfoMax: 1200,
  introMin: 40,
  introMax: 600,
  highlightsMin: 2,
  highlightsMax: 6,
  attractionsMax: 12,
  attractionNameMin: 2,
  attractionNameMax: 120,
  attractionDescriptionMax: 400,
};

const FAMILY_CAR_PRIORITY = ["avanza", "innova", "fortuner"];

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function clean(value) {
  return String(value ?? "").replace(/\r\n/g, "\n").trim();
}

function cleanLine(value) {
  return clean(value).replace(/\s+/g, " ");
}

function comparable(value) {
  return cleanLine(value).toLowerCase();
}

export function parseAreaHighlights(value) {
  let items = value;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];
    try {
      items = JSON.parse(trimmed);
    } catch {
      items = trimmed.split(/\r?\n/);
    }
  }
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => cleanLine(item))
    .filter(Boolean);
}

export function parseAreaAttractions(value) {
  let items = value;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];
    try {
      items = JSON.parse(trimmed);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      return {
        nama: cleanLine(item.nama ?? item.name),
        deskripsi: clean(item.deskripsi ?? item.description),
        gambar: cleanLine(item.gambar ?? item.image ?? item.image_url),
      };
    })
    .filter((item) => item && (item.nama || item.deskripsi || item.gambar));
}

export function mapAreaPageRow(row) {
  if (!row) return null;
  return {
    ...row,
    area_id: Number(row.area_id) || 0,
    slug: clean(row.slug),
    title: cleanLine(row.title),
    meta_title: cleanLine(row.meta_title),
    meta_description: cleanLine(row.meta_description),
    area_name: cleanLine(row.area_name),
    service_label: cleanLine(row.service_label),
    unit_group: AREA_UNIT_GROUPS.includes(row.unit_group) ? row.unit_group : "all",
    intro: clean(row.intro),
    unique_info: clean(row.unique_info),
    highlights: parseAreaHighlights(row.highlights),
    hero_image: cleanLine(row.hero_image),
    attractions: parseAreaAttractions(row.attractions),
    status: row.status === "published" ? "published" : "draft",
    client_confirmed: Boolean(Number(row.client_confirmed)),
    client_confirmation_source: cleanLine(row.client_confirmation_source),
    client_confirmed_at: row.client_confirmed_at || null,
    confirmed_content_hash: clean(row.confirmed_content_hash) || null,
    published_at: row.published_at || null,
    created_at: row.created_at || null,
    updated_at: row.updated_at || null,
  };
}

export function buildAreaBookingPrefill(page = {}) {
  const title = cleanLine(page.title);
  const areaName = cleanLine(page.area_name);
  const prefill = {};
  if (areaName) {
    prefill.pickup = areaName;
    prefill.returnLoc = areaName;
  }
  if (title) {
    prefill.notes = `Pengajuan dari halaman area: ${title}.`;
  }
  return prefill;
}

export function areaContentString(data = {}) {
  const highlights = Array.isArray(data.highlights)
    ? data.highlights.map((item) => cleanLine(item)).filter(Boolean)
    : parseAreaHighlights(data.highlights);
  const parts = [
    data.slug,
    data.title,
    data.meta_title,
    data.meta_description,
    data.area_name,
    data.service_label,
    data.unit_group,
    data.intro,
    data.unique_info,
    highlights.join("\n"),
  ];
  const heroImage = cleanLine(data.hero_image);
  if (heroImage) parts.push(heroImage);
  const attractions = parseAreaAttractions(data.attractions);
  if (attractions.length > 0) parts.push(JSON.stringify(attractions));
  return parts.map((value) => clean(value)).join("\n---\n");
}

export function validateAreaPageInput(input = {}, { existingPages = [], areaId = null } = {}) {
  const errors = [];
  const title = cleanLine(input.title);
  const rawSlug = cleanLine(input.slug);
  const slug = rawSlug || slugify(title);
  const metaTitle = cleanLine(input.meta_title) || title;
  const intro = clean(input.intro);
  const metaDescription = cleanLine(input.meta_description) || cleanLine(intro);
  const areaName = cleanLine(input.area_name);
  const serviceLabel = cleanLine(input.service_label);
  const uniqueInfo = clean(input.unique_info);
  const unitGroup = AREA_UNIT_GROUPS.includes(input.unit_group) ? input.unit_group : "all";
  const highlights = parseAreaHighlights(input.highlights);
  const heroImage = cleanLine(input.hero_image);
  const attractions = parseAreaAttractions(input.attractions);

  if (title.length < 5 || title.length > 150) {
    errors.push("Judul halaman harus 5 sampai 150 karakter.");
  }
  if (!slug || slug.length > 180 || !SLUG_PATTERN.test(slug)) {
    errors.push("Slug hanya boleh huruf kecil, angka, dan tanda hubung.");
  }
  if (metaTitle.length < 10 || metaTitle.length > 90) {
    errors.push("Judul SEO harus 10 sampai 90 karakter.");
  }
  if (metaDescription.length < 50 || metaDescription.length > 180) {
    errors.push("Deskripsi SEO harus 50 sampai 180 karakter.");
  }
  if (areaName.length < 2 || areaName.length > 100) {
    errors.push("Nama area wajib diisi (2 sampai 100 karakter).");
  }
  if (serviceLabel.length < 2 || serviceLabel.length > 80) {
    errors.push("Jenis layanan wajib diisi (2 sampai 80 karakter).");
  }
  if (!AREA_UNIT_GROUPS.includes(input.unit_group ?? "all")) {
    errors.push("Grup unit tidak valid.");
  }
  if (intro.length < AREA_LIMITS.introMin || intro.length > AREA_LIMITS.introMax) {
    errors.push("Pengantar halaman harus 40 sampai 600 karakter.");
  }
  if (uniqueInfo.length < AREA_LIMITS.uniqueInfoMin || uniqueInfo.length > AREA_LIMITS.uniqueInfoMax) {
    errors.push("Informasi unik wajib diisi minimal 80 karakter dan maksimal 1200 karakter.");
  }
  if (highlights.length < AREA_LIMITS.highlightsMin || highlights.length > AREA_LIMITS.highlightsMax) {
    errors.push("Minimal dua dan maksimal enam poin highlight wajib diisi.");
  }
  if (
    highlights.some((item) => item.length < 5 || item.length > 160) ||
    new Set(highlights.map((item) => item.toLowerCase())).size !== highlights.length
  ) {
    errors.push("Setiap highlight harus 5 sampai 160 karakter dan tidak duplikat.");
  }
  if (heroImage && !isLocalImagePath(heroImage)) {
    errors.push("Foto header harus berupa file gambar lokal di folder /images atau /uploads.");
  }
  if (attractions.length > AREA_LIMITS.attractionsMax) {
    errors.push("Daftar wisata maksimal 12 tempat.");
  }
  if (attractions.length > 0) {
    const invalidItem = attractions.find(
      (item) =>
        item.nama.length < AREA_LIMITS.attractionNameMin ||
        item.nama.length > AREA_LIMITS.attractionNameMax ||
        item.deskripsi.length < 5 ||
        item.deskripsi.length > AREA_LIMITS.attractionDescriptionMax ||
        (item.gambar && !isLocalImagePath(item.gambar)),
    );
    if (invalidItem) {
      errors.push(
        "Setiap wisata wajib punya nama (2-120 karakter), deskripsi (5-400 karakter), dan foto lokal bila diisi.",
      );
    }
    const attractionNames = attractions.map((item) =>
      item.nama.toLowerCase(),
    );
    if (new Set(attractionNames).size !== attractionNames.length) {
      errors.push("Nama wisata tidak boleh duplikat.");
    }
  }

  const currentId = Number(areaId ?? input.area_id ?? 0) || 0;
  const others = (existingPages || [])
    .map(mapAreaPageRow)
    .filter((page) => page && page.area_id !== currentId);

  if (slug && others.some((page) => comparable(page.slug) === comparable(slug))) {
    errors.push("Slug halaman sudah dipakai halaman area lain.");
  }
  if (title && others.some((page) => comparable(page.title) === comparable(title))) {
    errors.push("Judul halaman sudah dipakai halaman area lain.");
  }
  if (metaTitle && others.some((page) => comparable(page.meta_title) === comparable(metaTitle))) {
    errors.push("Judul SEO sudah dipakai halaman area lain.");
  }
  if (uniqueInfo && others.some((page) => comparable(page.unique_info) === comparable(uniqueInfo))) {
    errors.push("Informasi unik harus berbeda dari informasi unik halaman area lain.");
  }

  return {
    ok: errors.length === 0,
    errors,
    data: {
      slug,
      title,
      meta_title: metaTitle,
      meta_description: metaDescription,
      area_name: areaName,
      service_label: serviceLabel,
      unit_group: unitGroup,
      intro,
      unique_info: uniqueInfo,
      highlights,
      hero_image: heroImage,
      attractions,
    },
  };
}

export function isAreaPageConfirmed(page, hashFn) {
  const mapped = mapAreaPageRow(page);
  if (
    !mapped ||
    !mapped.client_confirmed ||
    !mapped.client_confirmation_source ||
    !mapped.confirmed_content_hash ||
    typeof hashFn !== "function"
  ) {
    return false;
  }
  return hashFn(mapped) === mapped.confirmed_content_hash;
}

export function matchesAreaUnitGroup(unit, categoryName, group = "all") {
  if (!group || group === "all") return true;
  const isMotor = /motor/i.test(String(categoryName || ""));
  return group === "motor" ? isMotor : !isMotor;
}

export function selectAreaUnits(units = [], categories = [], group = "all", limit = 3) {
  const categoryMap = new Map(
    (categories || []).map((category) => [
      String(category.category_id),
      category.category_name,
    ]),
  );
  const selected = (units || []).filter((unit) => {
    if (!unit || unit.active === false || unit.active === 0) return false;
    const categoryName = categoryMap.get(String(unit.category_id)) || "";
    return matchesAreaUnitGroup(unit, categoryName, group);
  });
  const prioritized = selected
    .map((unit, index) => {
      const name = String(unit.unit_name || "").toLowerCase();
      const rank = FAMILY_CAR_PRIORITY.findIndex((keyword) =>
        name.includes(keyword),
      );
      return { unit, index, rank: rank === -1 ? FAMILY_CAR_PRIORITY.length : rank };
    })
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map(({ unit }) => unit);
  return Number(limit) > 0 ? prioritized.slice(0, limit) : prioritized;
}

export function selectAreaShowcaseUnits(units = [], categories = [], limit = 6) {
  const total = Number(limit) > 0 ? Number(limit) : 6;
  const cars = selectAreaUnits(units, categories, "mobil", 0);
  const motors = selectAreaUnits(units, categories, "motor", 0);

  let carCount = Math.min(cars.length, Math.ceil(total / 2));
  let motorCount = Math.min(motors.length, total - carCount);
  const remaining = total - carCount - motorCount;
  if (remaining > 0) {
    const extraCars = Math.min(cars.length - carCount, remaining);
    carCount += extraCars;
    motorCount += Math.min(motors.length - motorCount, remaining - extraCars);
  }

  return [...cars.slice(0, carCount), ...motors.slice(0, motorCount)];
}
