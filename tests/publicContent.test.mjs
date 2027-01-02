import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync, existsSync } from "node:fs";

function read(path) {
  return readFileSync(path, "utf8");
}

test("halaman publik utama dirender di server sebagai Server Component", () => {
  const pages = [
    "src/app/(public)/page.js",
    "src/app/(public)/kendaraan/page.js",
    "src/app/(public)/kendaraan/[slug]/page.js",
    "src/app/(public)/tentang-kami/page.js",
    "src/app/(public)/hubungi-kami/page.js",
    "src/app/(public)/syarat-ketentuan/page.js",
  ];
  for (const path of pages) {
    assert.equal(existsSync(path), true, `${path} harus ada`);
    assert.equal(/^\s*["']use client["']/m.test(read(path)), false, `${path} tidak boleh Client Component`);
    assert.match(read(path), /generateMetadata|metadata/, `${path} harus punya metadata`);
  }
});

test("judul lama dan nomor WhatsApp palsu tidak tersisa", () => {
  const files = [
    "src/app/layout.js",
    "src/components/layout/Navbar.jsx",
    "src/app/admin/login/page.js",
    "src/lib/domain/report.js",
    "src/lib/utils/format.js",
  ];
  for (const path of files) {
    const content = read(path);
    assert.equal(content.includes("Rental Management"), false, `${path} masih memuat judul lama`);
    assert.equal(content.includes("Rental & Booking System"), false, `${path} masih memuat judul lama`);
    assert.equal(content.includes("6281234567890"), false, `${path} masih memuat nomor WhatsApp palsu`);
  }
});

test("beranda tidak menampilkan statistik dan testimoni buatan", () => {
  const home = read("src/app/(public)/page.js");
  assert.equal(home.includes("HOME_STATS"), false);
  assert.equal(home.includes("Sekilas Dalam Angka"), false);
  assert.equal(home.includes("Testimonial"), false);
  assert.equal(home.includes("1 Rb+"), false);
  assert.equal(home.includes("Tahun Pengalaman"), false);
  const stats = read("src/features/landing/Testimonial.jsx");
  assert.equal(stats.includes("Unit Armada"), false);
  assert.equal(stats.includes("CarFront"), false);
  assert.equal(stats.includes("units.length"), false);
});

test("semua gambar publik memakai next/image", () => {
  const files = [
    "src/app/(public)/page.js",
    "src/app/(public)/tentang-kami/page.js",
    "src/app/(public)/hubungi-kami/page.js",
    "src/components/layout/Navbar.jsx",
    "src/components/layout/Footer.jsx",
    "src/features/kendaraan/VehicleCard.jsx",
  ];
  for (const path of files) {
    assert.equal(/<img\b/.test(read(path)), false, `${path} masih memakai tag img`);
  }
});

test("gambar hero dikompres dan optimasi gambar aktif", () => {
  const size = statSync("public/images/hero-car.jpeg").size;
  assert.ok(size < 600 * 1024, `hero-car.jpeg terlalu besar: ${size} byte`);
  const config = read("next.config.mjs");
  assert.equal(config.includes("unoptimized"), false);
});

test("sitemap dinamis tanpa /booking", () => {
  const sitemap = read("src/app/sitemap.js");
  assert.equal(sitemap.includes("/booking"), false);
  assert.match(sitemap, /getActiveUnits/);
  assert.match(sitemap, /buildSitemapEntries/);
});

test("tema terang menjadi default dengan kanvas #FAF8F2", () => {
  const layout = read("src/app/layout.js");
  assert.match(layout, /data-theme="light"/);
  const theme = read("src/context/ThemeContext.jsx");
  assert.match(theme, /useState\("light"\)/);
  const css = read("src/app/globals.css");
  assert.match(css, /--theme-canvas:\s*#FAF8F2/i);
});

test("halaman syarat memuat seluruh ketentuan wajib", () => {
  const page = read("src/app/(public)/syarat-ketentuan/page.js");
  for (const keyword of ["dokumen", "deposit", "Keterlambatan", "Pembatalan", "BBM", "Kerusakan", "konfirmasi admin"]) {
    assert.match(page, new RegExp(keyword, "i"), `halaman syarat harus memuat ${keyword}`);
  }
  assert.match(read("src/lib/seo/sitemap.js"), /\/syarat-ketentuan/);
  assert.match(read("src/components/layout/Footer.jsx"), /\/syarat-ketentuan/);
  assert.match(read("src/components/layout/Navbar.jsx"), /\/syarat-ketentuan/);
});

test("URL detail memakai slug dan ID lama diarahkan permanen", () => {
  const detail = read("src/app/(public)/kendaraan/[slug]/page.js");
  assert.match(detail, /permanentRedirect/);
  assert.match(detail, /getUnitBySlugOrId/);
});

test("halaman, section, dan database area sudah dihapus", () => {
  assert.equal(existsSync("src/app/(public)/area/[slug]/page.js"), false);
  assert.equal(existsSync("src/lib/domain/areaPages.js"), false);
  assert.equal(existsSync("src/lib/server/areaPages.js"), false);
  const home = read("src/app/(public)/page.js");
  assert.equal(home.includes("getPublishedAreaPages"), false);
  assert.equal(home.includes("area-layanan"), false);
  assert.equal(home.includes("Lihat area"), false);
  const api = read("src/app/api/data/route.js");
  assert.equal(api.includes("areaPages"), false);
  const footer = read("src/components/layout/Footer.jsx");
  assert.equal(footer.includes("area-layanan"), false);
  const nav = read("src/features/admin/adminConfig.js");
  assert.equal(nav.includes('"areas"'), false);
});

test("kartu kendaraan terhubung langsung ke booking aktual", () => {
  const card = read("src/features/kendaraan/VehicleCard.jsx");
  assert.match(card, /BookingTrigger/);
  assert.match(card, /bookingPrefill/);
  assert.match(card, /Pesan unit ini/);
  const form = read("src/features/booking/BookingForm.jsx");
  assert.match(form, /useState\(prefill\.notes \|\| ""\)/);
});
