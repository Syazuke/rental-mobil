import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  FLEXIBLE_RENTAL_TERMS,
  SERVICE_GROUPS,
} from "../src/lib/data/serviceCatalog.js";

test("beranda memasang bagian layanan", () => {
  const home = readFileSync("src/app/(public)/page.js", "utf8");
  assert.match(home, /import ServicesSection from "@\/features\/landing\/ServicesSection"/);
  assert.match(home, /<ServicesSection business=\{business\} \/>/);
});

test("bagian layanan memuat seluruh kategori dan item", () => {
  assert.deepEqual(
    SERVICE_GROUPS.map((group) => group.title),
    ["Sewa kendaraan", "Antar jemput & perjalanan", "Acara & wisata"],
  );
  const titles = SERVICE_GROUPS.flatMap((group) => group.items.map((item) => item.title));
  assert.deepEqual(titles, [
    "Sewa mobil & motor",
    "Pelayanan dinas",
    "Antar jemput stasiun",
    "Antar jemput bandara",
    "Dalam kota / luar kota",
    "Hotel ke hotel",
    "Charter drop off",
    "Ziaroh",
    "Wedding car",
    "Paket wisata",
  ]);
  for (const group of SERVICE_GROUPS) {
    for (const item of group.items) {
      assert.ok(item.description.length > 0, `${item.title} harus punya deskripsi`);
    }
  }
  assert.deepEqual(FLEXIBLE_RENTAL_TERMS, [
    "Per jam",
    "Harian",
    "Mingguan",
    "Bulanan",
    "Tahunan",
  ]);
});

test("bagian layanan memakai tautan WhatsApp dari nomor bisnis", () => {
  const section = readFileSync("src/features/landing/ServicesSection.jsx", "utf8");
  assert.match(section, /normalizeWhatsAppNumber\(business\.wa_number\)/);
  assert.match(section, /https:\/\/wa\.me\/\$\{number\}\?text=\$\{encodeURIComponent\(message\)\}/);
  assert.match(section, /Tanya layanan ini/);
  assert.match(section, /Chat admin via WhatsApp/);
  assert.match(section, /noopener noreferrer/);
});
