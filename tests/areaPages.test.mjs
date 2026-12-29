import test from "node:test";
import assert from "node:assert/strict";
import {
  areaContentString,
  buildAreaBookingPrefill,
  isAreaPageConfirmed,
  mapAreaPageRow,
  matchesAreaUnitGroup,
  parseAreaHighlights,
  selectAreaUnits,
  validateAreaPageInput,
} from "../src/lib/domain/areaPages.js";

function validPage(overrides = {}) {
  return {
    slug: "sewa-mobil-tasikmalaya",
    title: "Sewa Mobil Tasikmalaya",
    meta_title: "Sewa Mobil Tasikmalaya Harian dan Rombongan",
    meta_description:
      "Sewa mobil Tasikmalaya untuk perjalanan harian, keluarga, dan usaha. Ketersediaan unit dikonfirmasi admin sebelum pembayaran.",
    area_name: "Tasikmalaya",
    service_label: "Sewa Mobil",
    unit_group: "mobil",
    intro:
      "Layanan sewa mobil untuk kebutuhan perjalanan harian, keluarga, dan usaha di wilayah Tasikmalaya.",
    unique_info:
      "Halaman ini khusus membahas perjalanan harian di Kota Tasikmalaya dengan titik jemput di kantor atau lokasi yang disepakati. Rute dan ketersediaan unit selalu dikonfirmasi admin sebelum pembayaran.",
    highlights: [
      "Perjalanan harian dalam Kota Tasikmalaya",
      "Kunjungan keluarga dan usaha",
      "Konfirmasi admin sebelum pembayaran",
    ],
    ...overrides,
  };
}

test("memvalidasi halaman area dengan informasi unik dan highlight", () => {
  const result = validateAreaPageInput(validPage());
  assert.equal(result.ok, true);
  assert.deepEqual(result.errors, []);
  assert.equal(result.data.slug, "sewa-mobil-tasikmalaya");
  assert.equal(result.data.unit_group, "mobil");
  assert.equal(result.data.highlights.length, 3);
});

test("menolak informasi unik pendek, highlight kurang, dan slug tidak valid", () => {
  const shortInfo = validateAreaPageInput(validPage({ unique_info: "Terlalu pendek" }));
  assert.equal(shortInfo.ok, false);
  assert.ok(shortInfo.errors.some((item) => /informasi unik/i.test(item)));

  const fewHighlights = validateAreaPageInput(validPage({ highlights: ["Hanya satu poin"] }));
  assert.equal(fewHighlights.ok, false);
  assert.ok(fewHighlights.errors.some((item) => /highlight/i.test(item)));

  const badSlug = validateAreaPageInput(validPage({ slug: "Slug Tidak Valid!" }));
  assert.equal(badSlug.ok, false);
  assert.ok(badSlug.errors.some((item) => /slug/i.test(item)));
});

test("menolak duplikat slug, judul, dan informasi unik antar halaman", () => {
  const existing = [
    {
      area_id: 1,
      ...validPage(),
      highlights: JSON.stringify(validPage().highlights),
    },
  ];
  const sameInfo = validateAreaPageInput(
    validPage({
      slug: "halaman-baru",
      title: "Halaman Baru",
      meta_title: "Halaman Baru Sewa Mobil Tasikmalaya",
      unique_info: validPage().unique_info,
    }),
    { existingPages: existing },
  );
  assert.equal(sameInfo.ok, false);
  assert.ok(sameInfo.errors.some((item) => /informasi unik/i.test(item)));

  const sameSlug = validateAreaPageInput(validPage(), { existingPages: existing });
  assert.equal(sameSlug.ok, false);
  assert.ok(sameSlug.errors.some((item) => /slug/i.test(item)));

  const editingSame = validateAreaPageInput(
    validPage({ area_id: 1 }),
    { existingPages: existing, areaId: 1 },
  );
  assert.equal(editingSame.ok, true);
});

test("memetakan baris database dan mengurai highlight", () => {
  const row = {
    area_id: "2",
    slug: "sewa-motor-tasikmalaya",
    title: "Sewa Motor Tasikmalaya",
    meta_title: "Sewa Motor Tasikmalaya",
    meta_description: "Deskripsi",
    area_name: "Tasikmalaya",
    service_label: "Sewa Motor",
    unit_group: "motor",
    intro: "Intro",
    unique_info: "Informasi unik",
    highlights: JSON.stringify(["Poin satu", "Poin dua"]),
    status: "published",
    client_confirmed: 1,
    client_confirmation_source: "WA - Bapak A",
  };
  const mapped = mapAreaPageRow(row);
  assert.equal(mapped.area_id, 2);
  assert.equal(mapped.client_confirmed, true);
  assert.deepEqual(mapped.highlights, ["Poin satu", "Poin dua"]);
  assert.deepEqual(parseAreaHighlights("Poin A\nPoin B"), ["Poin A", "Poin B"]);
});

test("menyusun string konten deterministik untuk hash konfirmasi", () => {
  const page = validPage();
  const first = areaContentString(page);
  const second = areaContentString({ ...page, highlights: [...page.highlights] });
  const changed = areaContentString({ ...page, unique_info: `${page.unique_info} Tambahan.` });
  assert.equal(first, second);
  assert.notEqual(first, changed);
});

test("memeriksa konfirmasi klien harus cocok dengan hash isi terbaru", () => {
  const hash = (page) => `hash:${areaContentString(page)}`;
  const page = {
    ...validPage(),
    client_confirmed: 1,
    client_confirmation_source: "WA - Bapak A",
    client_confirmed_at: "2026-12-29 10:00:00",
  };
  page.confirmed_content_hash = hash(page);
  assert.equal(isAreaPageConfirmed(page, hash), true);
  assert.equal(
    isAreaPageConfirmed({ ...page, unique_info: `${page.unique_info} Perubahan.` }, hash),
    false,
  );
  assert.equal(isAreaPageConfirmed({ ...page, client_confirmation_source: "" }, hash), false);
  assert.equal(isAreaPageConfirmed({ ...page, client_confirmed: 0 }, hash), false);
});

test("memfilter unit sesuai grup halaman area", () => {
  const categories = [
    { category_id: 1, category_name: "MPV" },
    { category_id: 2, category_name: "Motor" },
  ];
  const units = [
    { unit_id: "UNT-1", category_id: 1, active: true },
    { unit_id: "UNT-2", category_id: 2, active: true },
    { unit_id: "UNT-3", category_id: 1, active: false },
  ];
  assert.equal(matchesAreaUnitGroup(units[0], "MPV", "mobil"), true);
  assert.equal(matchesAreaUnitGroup(units[1], "Motor", "mobil"), false);
  assert.equal(matchesAreaUnitGroup(units[1], "Motor", "motor"), true);
  assert.deepEqual(
    selectAreaUnits(units, categories, "motor", 3).map((unit) => unit.unit_id),
    ["UNT-2"],
  );
  assert.deepEqual(
    selectAreaUnits(units, categories, "all", 3).map((unit) => unit.unit_id),
    ["UNT-1", "UNT-2"],
  );
});

test("menyusun prefill booking dari halaman area", () => {
  assert.deepEqual(
    buildAreaBookingPrefill({
      title: "Sewa Mobil Tasikmalaya",
      area_name: "Tasikmalaya",
    }),
    {
      pickup: "Tasikmalaya",
      returnLoc: "Tasikmalaya",
      notes: "Pengajuan dari halaman area: Sewa Mobil Tasikmalaya.",
    },
  );
  assert.deepEqual(buildAreaBookingPrefill({ title: "Antar Jemput Stasiun" }), {
    notes: "Pengajuan dari halaman area: Antar Jemput Stasiun.",
  });
  assert.deepEqual(buildAreaBookingPrefill({}), {});
});
