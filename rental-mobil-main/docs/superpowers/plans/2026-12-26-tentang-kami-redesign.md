# Halaman Tentang Kami Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun ulang halaman Tentang Kami cv.arshakarentcar mengikuti struktur referensi Indorent dengan palet emas-hitam situs dan konten yang mudah disunting.

**Architecture:** Konten editorial disimpan di `src/lib/aboutContent.mjs` bersama fungsi murni `buildAboutContent` yang menggabungkan data bisnis, armada, dan kategori dari `RentalContext`. Halaman `src/app/tentang-kami/page.js` hanya merender hasilnya sebagai komponen client karena memakai `useRental` dan tombol booking. Gaya khusus halaman ditambahkan ke `globals.css`; font display ditambahkan di `layout.js`.

**Tech Stack:** Next.js 15 App Router, React 19, Tailwind CSS v4, lucide-react, `next/font/google`, Node test runner.

**Spec:** `docs/superpowers/specs/2026-12-26-tentang-kami-redesign-design.md`

## Global Constraints

- Jangan menulis komentar di dalam kode (JS, JSX, CSS, SQL).
- Palet mengikuti token tema situs: emas-hitam, mode terang dan gelap.
- Tidak mengubah skema database, API, panel admin, Navbar, atau Footer.
- Tidak menambah dependency baru.
- Semua konten yang dapat disunting pemilik usaha berada di `src/lib/aboutContent.mjs`.
- Jangan mengarang tahun berdiri, sertifikasi, atau jumlah pelanggan.

## Review Focus

- Data bisnis kosong atau armada kosong tidak boleh menghasilkan `undefined`, `NaN`, atau tautan WhatsApp/telepon rusak; ditest di Task 1.
- Telepon, alamat, dan area layanan panjang harus membungkus rapi di layar 360px tanpa overflow; dicek di Task 4.
- Kontras teks pada hero gelap, panel visi-misi, kartu CTA putih, dan mode terang/gelap harus tetap terbaca; dicek di Task 4.
- Tautan WhatsApp harus memakai nomor digit saja dan pesan ter-encode; ditest di Task 1 dan dicek di HTML SSR Task 4.
- Tombol booking di CTA harus membuka modal yang sama dengan halaman lain; dicek di Task 4.

---

### Task 1: Modul Konten Halaman

**Files:**
- Create: `src/lib/aboutContent.mjs`
- Test: `tests/aboutContent.test.mjs`

**Interfaces:**
- Produces: `ABOUT_CONTENT`, `buildAboutContent({ business, units, categories })`
- `buildAboutContent` returns `{ hero, story, quote, visionMission, timeline, cta }`
- `hero.summary` adalah array `{ label, value }`
- `cta.highlights` adalah array string
- `cta` berisi `whatsappUrl`, `phoneUrl`, `phone`

- [ ] **Step 1: Write the failing test**

```js
import test from "node:test";
import assert from "node:assert/strict";
import { buildAboutContent } from "../src/lib/aboutContent.mjs";

const business = {
  business_name: "cv.arshakarentcar",
  phone: "+62 812-3456-7890",
  wa_number: "6281234567890",
  address: "Jl. Siliwangi No. 45, Tasikmalaya, Jawa Barat",
  hours: "Sen–Min: 08.00–22.00 WIB",
  service_area: "Tasikmalaya, Ciamis, Garut, Bandung & Bandara",
};

test("menggabungkan data bisnis dan armada aktif", () => {
  const content = buildAboutContent({
    business,
    units: [{ active: true }, { active: true }, { active: false }],
    categories: [{ category_id: 1 }, { category_id: 2 }],
  });

  assert.equal(content.hero.titleLead, "Mitra perjalanan Anda");
  assert.equal(content.hero.titleAccent, "di Tasikmalaya");
  assert.equal(content.hero.summary.find((i) => i.label === "Armada").value, "2 unit");
  assert.equal(content.hero.summary.find((i) => i.label === "Kategori").value, "2 pilihan");
  assert.match(content.story.intro, /cv\.arshakarentcar/);
  assert.match(content.story.intro, /Tasikmalaya, Ciamis/);
  assert.equal(content.cta.whatsappUrl, `https://wa.me/6281234567890?text=${encodeURIComponent("Halo cv.arshakarentcar, saya ingin bertanya tentang sewa mobil.")}`);
  assert.equal(content.cta.phoneUrl, "tel:+6281234567890");
  assert.equal(content.cta.phone, "+62 812-3456-7890");
  assert.deepEqual(content.cta.highlights, ["2 unit armada", "7 pilihan layanan", "Konfirmasi via WhatsApp"]);
});

test("tetap aman saat data bisnis kosong", () => {
  const content = buildAboutContent({
    business: { business_name: "CV Arsha" },
    units: [],
    categories: [],
  });

  assert.equal(content.hero.summary.find((i) => i.label === "Armada").value, "0 unit");
  assert.equal(content.hero.summary.find((i) => i.label === "Kantor pusat").value, "-");
  assert.equal(content.cta.whatsappUrl, "#");
  assert.equal(content.cta.phoneUrl, "#");
  assert.ok(!JSON.stringify(content).includes("undefined"));
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/aboutContent.test.mjs`
Expected: FAIL karena modul `aboutContent.mjs` belum ada.

- [ ] **Step 3: Implement `ABOUT_CONTENT` dan `buildAboutContent` di `src/lib/aboutContent.mjs`**

Isi `ABOUT_CONTENT` dengan teks lengkap berikut:

- Hero: `titleLead: "Mitra perjalanan Anda"`, `titleAccent: "di Tasikmalaya"`, deskripsi tentang sewa mobil untuk perjalanan pribadi, keluarga, rombongan, dan usaha.
- Story: label `TENTANG KAMI`, judul `Tumbuh bersama kepercayaan pelanggan`, intro dan tiga paragraf yang menyebut `{businessName}`, `{serviceArea}`, kategori armada, dan layanan; gambar `/images/luxury-mpv.jpg`, alt `Unit MPV hitam siap untuk perjalanan keluarga dan bisnis`, badge `Jam operasional`.
- Quote: terima kasih kepada pelanggan setia dan komitmen layanan nyaman, jujur, dapat diandalkan.
- VisionMission: label `VISI & MISI`, judul `Arah yang kami pegang dalam setiap layanan`, dua item `Visi` dan `Misi`.
- Timeline: label `SEJARAH PERUSAHAAN`, judul `Tonggak perjalanan kami`, empat milestone dengan tahun `01` sampai `04` (penanda tahap, bukan tahun karangan), masing-masing `year`, `title`, `text`, `tags`.
- CTA: label `KONTAK`, judul `Hubungi Kami untuk Penawaran Sewa Mobil Terbaik!`, deskripsi, `helperBadge: "Tim kami siap membantu"`, `whatsappLabel: "Chat WhatsApp"`, `callLabel: "Telepon"`, `whatsappMessage: "Halo {businessName}, saya ingin bertanya tentang sewa mobil."`, `secondaryAction: "Atau buat permintaan booking sekarang"`.
- `servicesHeading: "Layanan yang tersedia"`.

`buildAboutContent` mengganti token `{businessName}`, `{serviceArea}`, `{address}`, `{hours}` pada semua string konten, menghitung armada aktif (`Array.isArray(units) ? units.filter((u) => u.active).length : 0`), kategori (`categories.length`), membuat summary enam baris (`Nama perusahaan`, `Bidang usaha`, `Kantor pusat`, `Armada`, `Kategori`, `Area layanan`), membentuk `whatsappUrl` hanya jika nomor digit tersedia (selain itu `"#"`), `phoneUrl` hanya jika nomor telepon tersedia (selain itu `"#"`), dan `highlights` tiga item. Nilai bisnis yang kosong menjadi `"-"`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/aboutContent.test.mjs`
Expected: PASS dua test.

- [ ] **Step 5: Commit**

```bash
git add src/lib/aboutContent.mjs tests/aboutContent.test.mjs
git commit -m "feat: tambah konten halaman tentang kami"
```

---

### Task 2: Font Display, Gaya Gelap, dan Ikon Layanan

**Files:**
- Modify: `src/app/layout.js`
- Modify: `src/app/globals.css`
- Modify: `src/components/ServicesSection.jsx`

**Interfaces:**
- Produces: utilitas Tailwind `font-display`, kelas `.about-dark-surface`, ekspor `SERVICE_ICONS` dari `ServicesSection.jsx`.

- [ ] **Step 1: Tambahkan font display di `layout.js`**

Impor `Playfair_Display` dari `next/font/google`, buat instance dengan `subsets: ["latin"]`, `variable: "--font-playfair"`, `display: "swap"`, lalu pasang variabelnya pada elemen `html` bersama `inter.variable`.

- [ ] **Step 2: Daftarkan token font dan kelas gelap di `globals.css`**

Di `@theme inline`, tambahkan `--font-display: var(--font-playfair), "Playfair Display", Georgia, serif;`. Tambahkan `.about-dark-surface` dengan latar hitam dan gradien emas radial.

- [ ] **Step 3: Ekspor `SERVICE_ICONS` dari `ServicesSection.jsx`**

Ubah deklarasi konstanta menjadi `export const SERVICE_ICONS = { ... }` tanpa mengubah pemakaian di komponen.

- [ ] **Step 4: Verifikasi build**

Run: `npm run build`
Expected: build sukses dan font terunduh.

- [ ] **Step 5: Commit**

```bash
git add src/app/layout.js src/app/globals.css src/components/ServicesSection.jsx
git commit -m "style: siapkan tipografi dan permukaan gelap halaman tentang kami"
```

---

### Task 3: Bangun Ulang Halaman Tentang Kami

**Files:**
- Modify: `src/app/tentang-kami/page.js`

**Interfaces:**
- Consumes: `ABOUT_CONTENT`, `buildAboutContent` dari `@/lib/aboutContent.mjs`; `SERVICE_ICONS` dari `@/components/ServicesSection`; `SERVICES` dari `@/lib/services`; `useRental` dari `@/context/RentalContext`.
- Produces: halaman `/tentang-kami` dengan tujuh bagian.

- [ ] **Step 1: Ganti seluruh isi `page.js` dengan struktur berikut**

Komponen `"use client"` memanggil `useRental()` untuk `business`, `units`, `categories`, `openBookingModal`, lalu `buildAboutContent({ business, units, categories })`.

Urutan render:

1. Hero gelap penuh dengan gambar latar `/images/porsche-suv.jpg` bergaya redup, breadcrumb, judul serif dua warna, deskripsi, dan panel `Sekilas perusahaan` berisi `content.hero.summary`.
2. Bagian cerita: label, judul serif, foto potret MPV dengan badge jam operasional, intro dan paragraf di kolom kanan.
3. Strip layanan: label dan grid semua item `SERVICES` dengan ikon dari `SERVICE_ICONS`.
4. Kutipan tengah dengan ikon kutip emas dan teks serif.
5. Bagian `about-dark-surface`: judul di kiri, dua kartu kaca Visi dan Misi di kanan dengan ikon lucide.
6. Timeline: judul di kiri, daftar milestone di kanan dengan garis vertikal, titik emas, tahun/tahap serif, deskripsi, dan chip tag.
7. CTA gelap dengan gambar latar `/images/mercedes-sedan.jpg` redup, judul serif, kartu WhatsApp putih dan kartu telepon kaca, tombol sekunder yang memanggil `openBookingModal()` (elemen `<button type="button">`), lalu tiga highlight. Beri margin bawah negatif `-mb-16` agar menyatu dengan Footer.

Gunakan `ChevronRight`, `Quote`, `Target`, `Compass`, `CheckCircle2`, `ArrowRight`, `ArrowUpRight`, `Phone`, `MessageCircle`, `Clock`, `Car`, `MapPin` dari lucide-react sesuai kebutuhan. Semua tautan eksternal memakai `target="_blank"` dan `rel="noopener noreferrer"`. Jangan menulis komentar.

- [ ] **Step 2: Verifikasi tidak ada teks lama yang tertinggal**

Run: `rg "Tanya jawab|Ulasan pelanggan|20 rb" src/app/tentang-kami/page.js`
Expected: tidak ada hasil.

- [ ] **Step 3: Commit**

```bash
git add src/app/tentang-kami/page.js
git commit -m "feat: bangun ulang halaman tentang kami"
```

---

### Task 4: Verifikasi Akhir

**Files:**
- Tidak ada perubahan kode wajib.

- [ ] **Step 1: Jalankan unit test**

Run: `node --test tests/aboutContent.test.mjs`
Expected: semua test PASS.

- [ ] **Step 2: Jalankan build produksi**

Run: `npm run build`
Expected: build sukses tanpa error.

- [ ] **Step 3: Jalankan server produksi dan cek HTML `/tentang-kami`**

Run server di port 3100, lalu ambil HTML halaman. Pastikan HTML memuat `Mitra perjalanan Anda`, `Tumbuh bersama kepercayaan pelanggan`, `Visi`, `Misi`, `Tonggak perjalanan kami`, `Hubungi Kami untuk Penawaran Sewa Mobil Terbaik!`, tautan `https://wa.me/6281234567890`, `tel:+6281234567890`, serta tidak memuat `undefined` atau `NaN`.

- [ ] **Step 4: Cek visual mode terang dan gelap di lebar desktop dan mobile**

Ambil tangkapan layar jika browser headless tersedia. Periksa hero, kontras kartu, wrapping alamat, timeline, CTA, dan sambungan ke Footer. Perbaiki jika ada overflow atau kontras buruk, lalu ulangi build dan test.

- [ ] **Step 5: Commit perbaikan bila ada**

```bash
git add <file-yang-diubah>
git commit -m "fix: rapikan tampilan halaman tentang kami"
```
