import test from "node:test";
import assert from "node:assert/strict";
import {
  areaContentString,
  buildAreaBookingPrefill,
  isAreaPageConfirmed,
  mapAreaPageRow,
  matchesAreaUnitGroup,
  parseAreaHighlights,
  selectAreaShowcaseUnits,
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

test("memetakan dan memvalidasi foto header serta daftar wisata", () => {
  const mapped = mapAreaPageRow({
    area_id: "1",
    slug: "sewa-mobil-tasikmalaya",
    title: "Sewa Mobil Tasikmalaya",
    hero_image: "/images/hero-area.jpg",
    attractions: JSON.stringify([
      { nama: "Wisata A", deskripsi: "Deskripsi wisata", gambar: "/images/a.jpg" },
    ]),
  });
  assert.equal(mapped.hero_image, "/images/hero-area.jpg");
  assert.deepEqual(mapped.attractions, [
    { nama: "Wisata A", deskripsi: "Deskripsi wisata", gambar: "/images/a.jpg" },
  ]);

  const valid = validateAreaPageInput(
    validPage({
      hero_image: "/uploads/areas/hero.webp",
      attractions: [
        { nama: "Wisata A", deskripsi: "Deskripsi wisata", gambar: "/images/a.jpg" },
        { nama: "Wisata B", deskripsi: "Deskripsi lain", gambar: "" },
      ],
    }),
  );
  assert.equal(valid.ok, true);
  assert.equal(valid.data.hero_image, "/uploads/areas/hero.webp");
  assert.equal(valid.data.attractions.length, 2);

  const badImage = validateAreaPageInput(
    validPage({ hero_image: "https://example.com/gambar.jpg" }),
  );
  assert.equal(badImage.ok, false);
  assert.ok(badImage.errors.some((item) => /foto header/i.test(item)));

  const badAttraction = validateAreaPageInput(
    validPage({
      attractions: [{ nama: "A", deskripsi: "x", gambar: "/images/a.jpg" }],
    }),
  );
  assert.equal(badAttraction.ok, false);
  assert.ok(badAttraction.errors.some((item) => /wisata/i.test(item)));

  const duplicateAttraction = validateAreaPageInput(
    validPage({
      attractions: [
        { nama: "Wisata A", deskripsi: "Deskripsi wisata", gambar: "" },
        { nama: "wisata a", deskripsi: "Deskripsi lain", gambar: "" },
      ],
    }),
  );
  assert.equal(duplicateAttraction.ok, false);
  assert.ok(duplicateAttraction.errors.some((item) => /duplikat/i.test(item)));
});

test("hash konfirmasi hanya berubah jika foto header atau wisata terisi", () => {
  const base = validPage();
  const baseString = areaContentString(base);
  assert.equal(
    areaContentString({ ...base, hero_image: "", attractions: [] }),
    baseString,
  );
  assert.equal(
    areaContentString({ ...base, hero_image: "   ", attractions: "[]" }),
    baseString,
  );
  assert.notEqual(
    areaContentString({ ...base, hero_image: "/images/hero-area.jpg" }),
    baseString,
  );
  assert.notEqual(
    areaContentString({
      ...base,
      attractions: [
        { nama: "Wisata A", deskripsi: "Deskripsi wisata", gambar: "/images/a.jpg" },
      ],
    }),
    baseString,
  );
  assert.equal(
    areaContentString({
      ...base,
      attractions: [
        { nama: "Wisata A", deskripsi: "Deskripsi wisata", gambar: "/images/a.jpg" },
      ],
    }),
    areaContentString({
      ...base,
      attractions: [
        { gambar: "/images/a.jpg", nama: "Wisata A", deskripsi: "Deskripsi wisata" },
      ],
    }),
  );
});

test("mendahulukan mobil keluarga pada pilihan unit area", () => {
  const categories = [
    { category_id: 1, category_name: "MPV" },
    { category_id: 2, category_name: "SUV" },
    { category_id: 3, category_name: "Hatchback" },
  ];
  const units = [
    { unit_id: "UNT-1", unit_name: "Honda Brio", category_id: 3, active: true },
    { unit_id: "UNT-2", unit_name: "Toyota Fortuner", category_id: 2, active: true },
    { unit_id: "UNT-3", unit_name: "Mitsubishi Xpander", category_id: 1, active: true },
    { unit_id: "UNT-4", unit_name: "Toyota Innova Reborn", category_id: 1, active: true },
    { unit_id: "UNT-5", unit_name: "Toyota Avanza Facelift", category_id: 1, active: true },
  ];
  assert.deepEqual(
    selectAreaUnits(units, categories, "mobil", 3).map((unit) => unit.unit_id),
    ["UNT-5", "UNT-4", "UNT-2"],
  );
  assert.deepEqual(
    selectAreaUnits(units, categories, "mobil", 5).map((unit) => unit.unit_id),
    ["UNT-5", "UNT-4", "UNT-2", "UNT-1", "UNT-3"],
  );
});

test("menampilkan campuran tiga mobil dan tiga motor di halaman area", () => {
  const categories = [
    { category_id: 1, category_name: "MPV" },
    { category_id: 2, category_name: "SUV" },
    { category_id: 3, category_name: "Hatchback" },
    { category_id: 6, category_name: "Motor" },
  ];
  const units = [
    { unit_id: "CAR-1", unit_name: "Honda Brio", category_id: 3, active: true },
    { unit_id: "CAR-2", unit_name: "Toyota Fortuner", category_id: 2, active: true },
    { unit_id: "CAR-3", unit_name: "Mitsubishi Xpander", category_id: 1, active: true },
    { unit_id: "CAR-4", unit_name: "Toyota Innova Reborn", category_id: 1, active: true },
    { unit_id: "CAR-5", unit_name: "Toyota Avanza Facelift", category_id: 1, active: true },
    { unit_id: "MTR-1", unit_name: "Honda Beat", category_id: 6, active: true },
    { unit_id: "MTR-2", unit_name: "Honda Scoopy", category_id: 6, active: true },
    { unit_id: "MTR-3", unit_name: "Yamaha NMAX", category_id: 6, active: true },
    { unit_id: "MTR-OFF", unit_name: "Motor Nonaktif", category_id: 6, active: false },
  ];
  assert.deepEqual(
    selectAreaShowcaseUnits(units, categories, 6).map((unit) => unit.unit_id),
    ["CAR-5", "CAR-4", "CAR-2", "MTR-1", "MTR-2", "MTR-3"],
  );
  assert.deepEqual(
    selectAreaShowcaseUnits(units, categories, 4).map((unit) => unit.unit_id),
    ["CAR-5", "CAR-4", "MTR-1", "MTR-2"],
  );
});
