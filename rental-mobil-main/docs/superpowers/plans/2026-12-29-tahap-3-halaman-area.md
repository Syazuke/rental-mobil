# Halaman Area Tahap 3 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Menambahkan halaman area/layanan dinamis yang dikelola admin, tervalidasi informasi unik, dan hanya terbit setelah dikonfirmasi klien.

**Architecture:** Tabel `area_pages` menyimpan konten terstruktur, status draft/terbit, dan bukti konfirmasi klien berupa sumber, waktu, serta hash isi. Domain `areaPages.js` menangani validasi murni dan pemetaan baris; API admin menyimpan dengan transaksi; server publik hanya mengambil halaman terbit yang hash konfirmasinya cocok. UI publik berupa Server Component `/area` dan `/area/[slug]`; UI admin berupa tab dan modal baru.

**Tech Stack:** Next.js 15 App Router, React 19, MySQL/mysql2, Tailwind CSS, node:test.

**Spec:** `docs/superpowers/specs/2026-12-29-tahap-3-halaman-area-design.md`

## Global Constraints
- Tidak ada komentar di kode (JS, JSX, CSS, SQL).
- Tidak menjanjikan unit pasti tersedia.
- Migrasi SQL non-destruktif tanpa DROP/TRUNCATE/DELETE.
- Draft unpublished untuk 5 halaman target disiapkan lewat migrasi.
- Hanya halaman `published` + `client_confirmed` + hash cocok yang tampil publik dan masuk sitemap.

## Review Focus
- Isi halaman diubah setelah konfirmasi klien: publikasi harus ditolak sampai konfirmasi ulang.
- Informasi unik duplikat antar halaman: server harus menolak.
- Draft atau halaman belum dikonfirmasi diakses lewat `/area/[slug]`: harus 404.
- Harga/unit kosong pada halaman area: tetap memakai format "Hubungi kami".
- Draft bawaan dengan konten valid tetapi belum dikonfirmasi: tidak boleh tampil di sitemap.

---

### Task 1: Domain aturan halaman area dan tes murni
**Files:**
- Create: `src/lib/domain/areaPages.js`
- Create: `tests/areaPages.test.mjs`

**Interfaces:**
- Consumes: `slugify` dari `src/lib/utils/slug.js`.
- Produces: `AREA_UNIT_GROUPS`, `AREA_STATUSES`, `parseAreaHighlights`, `mapAreaPageRow`, `areaContentString`, `validateAreaPageInput`, `matchesAreaUnitGroup`, `selectAreaUnits`.

- [ ] Tulis tes validasi wajib (informasi unik minimal 80 karakter, minimal 2 highlights, slug valid), penolakan duplikat slug/judul/informasi unik, pemetaan baris, dan filter unit mobil/motor.
- [ ] Jalankan tes dan pastikan gagal karena modul belum ada.
- [ ] Implementasikan `src/lib/domain/areaPages.js` sesuai antarmuka.
- [ ] Jalankan `node --test tests/areaPages.test.mjs` dan pastikan lulus.

### Task 2: Migrasi v8 dan lima draft unpublished
**Files:**
- Create: `database/migrasi-v8.sql`
- Modify: `database/schema.sql`
- Modify: `tests/migration.test.mjs`

**Interfaces:**
- Produces tabel `area_pages` dengan kolom `area_id`, `slug`, `title`, `meta_title`, `meta_description`, `area_name`, `service_label`, `unit_group`, `intro`, `unique_info`, `highlights`, `status`, `client_confirmed`, `client_confirmation_source`, `client_confirmed_at`, `confirmed_content_hash`, `published_at`, `created_at`, `updated_at`.

- [ ] Tambahkan tes migrasi v8 non-destruktif dan pengecekan lima draft.
- [ ] Tambahkan `CREATE TABLE IF NOT EXISTS area_pages` ke `database/schema.sql` dan `database/migrasi-v8.sql`.
- [ ] Tambahkan `INSERT IGNORE` lima draft: `sewa-mobil-tasikmalaya`, `sewa-motor-tasikmalaya`, `antar-jemput-stasiun`, `sewa-mobil-ciamis`, `sewa-mobil-garut`, semuanya `status='draft'`, `client_confirmed=0`.
- [ ] Terapkan migrasi ke database aktif dan jalankan tes migrasi.

### Task 3: API admin, data admin, dan konfirmasi klien
**Files:**
- Create: `src/lib/server/areaPages.js`
- Modify: `src/app/api/admin/[resource]/route.js`
- Modify: `src/app/api/data/route.js`
- Modify: `src/lib/server/publicData.js`
- Modify: `src/context/RentalContext.jsx`

**Interfaces:**
- `hashAreaContent(data)` mengembalikan SHA-256 dari `areaContentString(data)`.
- `isAreaPageConfirmed(page)` memeriksa `client_confirmed`, sumber, dan kecocokan `confirmed_content_hash`.
- `saveAreaPage(body)` memvalidasi, mereset konfirmasi bila isi berubah, dan menolak `published` tanpa konfirmasi yang cocok.
- `getPublishedAreaPages()` dan `getAreaPageBySlug(slug)` hanya mengembalikan halaman terkonfirmasi yang cocok hash-nya.

- [ ] Implementasikan helper server dan endpoint `areas` pada `/api/admin/[resource]`.
- [ ] Kembalikan `areaPages` hanya untuk admin pada `/api/data`.
- [ ] Tambahkan `areaPages` dan `saveAreaPage` ke `RentalContext`.
- [ ] Tambahkan pengujian murni untuk hash/konfirmasi bila memungkinkan.

### Task 4: Halaman publik area, SEO, dan navigasi
**Files:**
- Create: `src/app/(public)/area/page.js`
- Create: `src/app/(public)/area/[slug]/page.js`
- Modify: `src/lib/seo/jsonLd.js`
- Modify: `src/lib/seo/sitemap.js`
- Modify: `src/app/sitemap.js`
- Modify: `src/components/layout/Footer.jsx`
- Modify: `tests/seo.test.mjs`
- Modify: `tests/publicContent.test.mjs`

**Interfaces:**
- `buildAreaPageSchema({ page, business, siteUrl })` mengembalikan schema `Service` atau `null`.
- `buildSitemapEntries({ ..., areaPages })` memasukkan `/area` dan hanya area `published` + `client_confirmed`.

- [ ] Implementasikan `/area` dan `/area/[slug]` sebagai Server Component dengan metadata, canonical, breadcrumb, schema, unit terkait, dan CTA WhatsApp.
- [ ] Halaman draft/belum dikonfirmasi mengembalikan `notFound()`.
- [ ] Perbarui sitemap dan tambahkan tautan footer `/area`.
- [ ] Perbarui/enambah tes SEO dan konten publik.

### Task 5: UI admin Halaman Area
**Files:**
- Create: `src/features/admin/areas/AreaPagesTab.jsx`
- Create: `src/features/admin/areas/AreaPageFormModal.jsx`
- Modify: `src/features/admin/adminConfig.js`
- Modify: `src/app/admin/page.js`

**Interfaces:**
- `AreaPagesTab` membaca `areaPages` dan `saveAreaPage` dari `RentalContext`.
- Form mengirim field konten, `client_confirmed`, `client_confirmation_source`, dan `status`.

- [ ] Tambahkan menu "Halaman Area" dengan ikon `MapPinned`.
- [ ] Tampilkan daftar status draft/terbit dan status konfirmasi klien.
- [ ] Buat modal tambah/ubah dengan textarea highlights satu poin per baris dan reset konfirmasi saat konten diubah.
- [ ] Pastikan checkbox terbit nonaktif bila konfirmasi klien belum dicentang.

### Task 6: Verifikasi akhir
- [ ] Jalankan `node --test tests/*.test.mjs`.
- [ ] Jalankan `npm run build`.
- [ ] Smoke test `/area`, `/area/[slug]` draft harus 404, `/api/data` publik tidak membocorkan draft, dan sitemap tidak memuat draft.
- [ ] Uji alur admin/simpan halaman uji lalu bersihkan data uji; atau verifikasi lewat database dan endpoint.
- [ ] Commit Tahap 3.
