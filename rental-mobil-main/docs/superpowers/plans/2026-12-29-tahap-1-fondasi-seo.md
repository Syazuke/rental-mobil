# Tahap 1 — Fondasi Teknis, SSR, dan SEO

## Tujuan

Halaman publik dirender di server dari database, URL kendaraan memakai slug, metadata dan JSON-LD akurat, sitemap dinamis, gambar dioptimalkan, data tidak jujur dihapus, tema terang menjadi default. Tidak mengubah fitur admin, keuangan, atau booking yang berjalan.

## Batasan

- Tidak ada komentar di dalam kode.
- Tidak ada perubahan harga/tarif, tidak ada pencarian tanggal yang memblokir unit, tidak ada halaman area (tahap berikutnya).
- Migrasi SQL tidak menghapus data.
- Testimoni hardcoded disembunyikan, statistik buatan dihapus.
- Tema default terang `#FAF8F2`, tema gelap tetap tersedia.

## Task 1 — Helper murni dan test

- `src/lib/utils/slug.js`: `slugify`, `uniqueSlug`, `isLegacyUnitId`.
- `src/lib/seo/site.js`: URL situs dan URL absolut.
- `src/lib/seo/metadata.js`: metadata halaman Indonesia, canonical, Open Graph, Twitter.
- `src/lib/seo/jsonLd.js`: AutoRental, Product/Offer hanya untuk harga valid, BreadcrumbList, FAQPage.
- `src/lib/seo/sitemap.js`: daftar URL sitemap tanpa `/booking`, termasuk unit aktif.
- Test: `tests/slug.test.mjs`, `tests/seo.test.mjs`.

## Task 2 — Migrasi database dan data publik server

- `database/migrasi-v6.sql`: kolom booking yang hilang dari v4, `units.slug` + backfill + unique index.
- `database/schema.sql`: kolom baru untuk instalasi baru.
- `database/seed.sql`: backfill slug setelah seed.
- `src/lib/domain/units.js`: parsing unit dan bentuk unit publik.
- `src/lib/server/publicData.js`: query bisnis, kategori, unit aktif, unit berdasarkan slug/ID (cached per request).
- Admin `POST /api/admin/units`: simpan slug unik.

## Task 3 — Tema terang default

- `src/app/layout.js`, `src/context/ThemeContext.jsx`: default terang, script awal terang.
- `src/app/globals.css`: kanvas terang `#FAF8F2`.

## Task 4 — Root layout, layout publik, admin provider, metadata global

- Root layout hanya `ThemeProvider`, metadata global tanpa "Rental Management & Booking System".
- `(public)/layout.js` + `PublicShell` dengan `RentalProvider initialData`.
- `admin/layout.js` + provider admin.
- `RentalContext` menerima `initialData`, tidak menampilkan skeleton di awal publik.
- Navbar/Footer logo `next/image`, hapus label lama.
- Hapus fallback nomor WA palsu.

## Task 5 — Beranda SSR

- `(public)/page.js` Server Component, data DB.
- Hapus statistik buatan dan testimoni hardcoded.
- Form hero dan tombol booking menjadi client island.
- Hero memakai `next/image`; JSON-LD AutoRental.

## Task 6 — Katalog SSR

- `(public)/kendaraan/page.js` Server Component dengan metadata, breadcrumb JSON-LD.
- Filter sebagai client island dari data server.
- `VehicleCard` memakai slug dan `next/image`.

## Task 7 — Detail kendaraan SSR dan redirect slug

- Pindah `[id]` ke `[slug]`, redirect permanen ID lama.
- `generateMetadata` unik + canonical + Open Graph + Product/Offer + Breadcrumb JSON-LD.
- Galeri menjadi client island, `next/image`.
- `loading.js` dipindah.

## Task 8 — Tentang Kami dan Hubungi Kami SSR

- Kedua halaman menjadi Server Component dengan metadata, canonical, breadcrumb JSON-LD.
- Interaksi menjadi client island kecil.
- Semua gambar memakai `next/image`.

## Task 9 — SEO teknis, gambar, dan pembersihan

- `sitemap.js` async dinamis, `robots.js` memakai URL situs.
- Hapus `unoptimized: true`.
- Kompres `public/images/hero-car.jpeg`.
- Hapus judul lama di login admin dan laporan; bersihkan data mock yang tidak jujur.
- Test `tests/publicContent.test.mjs`.

## Verifikasi

- `node --test tests/*.test.mjs`
- `npm run build`
- Smoke test HTTP: beranda, katalog, detail slug, redirect ID lama, tentang, hubungi, sitemap, robots, admin.
- Lighthouse mobile pada server produksi lokal; laporkan angka nyata.
