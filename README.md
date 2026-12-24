# cv.arshakarentcar — Rental Management & Booking System

Implementasi prototipe **Next.js (JavaScript / App Router) + TailwindCSS v4 + Supabase** berdasarkan dokumen **SRS v1.0** dan desain antarmuka dari file zip.

## Fitur Utama (Sesuai SRS)
- **Public Website**: Beranda (`/`), Katalog & Filter (`/kendaraan`), Detail Unit (`/kendaraan/[id]`), Tentang Kami (`/tentang-kami`), Hubungi Kami (`/hubungi-kami`), SEO (`sitemap.js` & `robots.js`).
- **Modul Booking (`/booking`)**: Validasi nomor WA & tanggal (BR-03), estimasi harga otomatis + layanan tambahan, penyimpanan status `Pending` (BR-04), dan redirect ke WhatsApp Admin.
- **Admin Dashboard (`/admin/login` & `/admin`)**: Autentikasi admin, Overview KPI, Manajemen Unit, Manajemen Booking dengan deteksi benturan jadwal (BR-06).

## Cara Menjalankan Lokal
```bash
npm install
cp .env.local.example .env.local
npm run dev
```

Buka `http://localhost:3000`. Tanpa konfigurasi `.env.local`, aplikasi berjalan otomatis dalam **mode demo** menggunakan data awal (`admin@sewamobil.id` / `admin123`).

## Setup Database Supabase
1. Buat project baru di [Supabase](https://supabase.com).
2. Buka **SQL Editor**, jalankan isi file `supabase/schema.sql`.
3. Buat user admin di **Authentication → Users**.
4. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` di `.env.local`.
