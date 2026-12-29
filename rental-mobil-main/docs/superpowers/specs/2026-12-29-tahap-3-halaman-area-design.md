# Tahap 3 — Halaman Area dan Konfirmasi Klien (Desain)

## Tujuan
Menyediakan halaman area/layanan yang dikelola admin untuk target lokal utama: sewa mobil Tasikmalaya, sewa motor Tasikmalaya, antar-jemput Stasiun Tasikmalaya, area Ciamis, dan area Garut. Setiap halaman wajib memiliki informasi unik dan hanya boleh terbit setelah klien mengonfirmasi kontennya.

## Batasan
- Tidak menambah komentar di kode (JS, JSX, CSS, SQL).
- Tidak menjanjikan ketersediaan unit pasti; ketersediaan dan total biaya tetap dikonfirmasi admin.
- Migrasi database non-destruktif dan tidak menghapus data.
- Desain visual dan tema terang dipertahankan.
- Draft unpublished disiapkan admin melalui migrasi agar dapat ditinjau dan dikonfirmasi klien.

## Pendekatan
Dipakai tabel khusus `area_pages` dengan konten terstruktur dan status publikasi eksplisit. Pendekatan ini dipilih agar admin dapat mengelola konten tanpa mengubah kode, sementara server dapat memvalidasi keunikan dan konfirmasi klien. Alternatif menyimpan di `business_settings` ditolak karena menyulitkan validasi per halaman dan sitemap dinamis.

## Aturan Publikasi
- Halaman berstatus `draft` atau belum dikonfirmasi klien tidak tampil publik dan tidak masuk sitemap.
- Konfirmasi klien dicatat dengan sumber konfirmasi, waktu, dan hash isi halaman.
- Jika isi halaman berubah setelah konfirmasi, halaman wajib dikonfirmasi ulang sebelum bisa diterbitkan kembali.
- Validasi server mewajibkan judul, slug, area, layanan, intro, informasi unik minimal 80 karakter, minimal dua poin keunggulan, serta keunikan slug/judul/informasi unik terhadap halaman lain.

## Rute Publik
- `/area` menampilkan daftar halaman area yang sudah terbit dan terkonfirmasi.
- `/area/[slug]` menampilkan halaman area dengan metadata, canonical, breadcrumb, schema Service, unit terkait, dan CTA WhatsApp.
- `/area` dan halaman terbit masuk sitemap; footer menautkan `/area`.

## Admin
- Tab "Halaman Area" menampilkan daftar halaman beserta status draft/terbit dan status konfirmasi klien.
- Form admin dapat membuat/mengubah halaman, mengisi informasi unik, menandai konfirmasi klien beserta sumbernya, dan menerbitkan halaman.
- Server menolak penerbitan tanpa konfirmasi klien yang cocok dengan isi terbaru.
