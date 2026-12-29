# View Transitions untuk Perpindahan Halaman

## Tujuan

Semua perpindahan halaman internal memakai View Transitions API agar pergantian halaman terasa halus, dengan animasi fade + slide yang konsisten dengan gaya yang sudah ada, tanpa perlu mengubah setiap tautan satu per satu.

## Cakupan

- Berlaku untuk seluruh halaman publik dan admin melalui provider global di root layout.
- Tautan eksternal, tautan `target="_blank"`, tautan unduhan, tautan `mailto:`/`tel:`, klik dengan tombol selain kiri, dan klik dengan tombol modifikasi (Ctrl/Cmd/Shift/Alt) tidak dicegat.
- Perpindahan hash di halaman yang sama atau tautan ke URL yang sama tidak memicu transisi.
- Animasi nonaktif saat `prefers-reduced-motion: reduce`; navigasi tetap berjalan normal.

## Pendekatan yang Dipilih

**Provider global yang mencegat klik tautan internal.** Komponen client `ViewTransitionProvider` dipasang di root layout, mendengarkan klik pada fase capture, lalu membungkus `router.push` dengan `document.startViewTransition`. Logika kelayakan tautan dan deteksi reduced motion diletakkan di util `src/lib/utils/viewTransition.js` agar bisa diuji terpisah.

Alternatif yang ditolak: memperluas `SharedTransitionLink` ke setiap tautan (lebih banyak titik ubah dan tautan baru bisa terlewat).

## Perilaku

1. Klik tautan internal yang memenuhi syarat dicegat (`preventDefault`), lalu navigasi dijalankan di dalam `document.startViewTransition`.
2. Promise transisi diselesaikan saat pathname berubah, dengan batas waktu fallback agar tidak menggantung.
3. Jika browser tidak mendukung View Transitions API atau pengguna memilih reduced motion, navigasi langsung memakai `router.push`.
4. `SharedTransitionLink` tetap berfungsi sebagai fallback dengan logika yang sama dan menghormati reduced motion.
5. CSS `::view-transition-*` yang sudah ada dipertahankan, ditambah aturan yang mematikan animasi saat reduced motion.
