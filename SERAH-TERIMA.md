# Serah terima: dashboard admin rental mobil

## Prompt untuk sesi berikutnya (salin semua, lampirkan zip proyek terbaru)

Proyek: web rental mobil (Next.js 15, MySQL), repo github.com/Syazuke/rental-mobil, branch `perbaikan-admin`. Dikerjakan berdua; bagian saya dashboard admin/owner. Jawab dalam bahasa Indonesia. Saya pakai Windows PowerShell. Baca AGENTS.md dan SERAH-TERIMA.md, lalu lanjutkan audit dari daftar "Belum diperiksa". Kriteria: kebenaran dan kasus tepi, keamanan, penanganan error, keterbacaan, struktur, KISS/YAGNI, unit test, performa, konsistensi, dokumentasi, redundansi. Perbaiki temuan, jalankan `node --test tests/*.test.mjs` dan build, kirim zip berisi file yang berubah beserta perintah pasang dan push.

## Sudah dikerjakan
- Kategori beban, uang muka hangus, utang awal, biaya per mobil, aset dan penyusutan (perlu `database/migrasi-aset.sql`).
- Invoice PDF berlogo selebar layar HP, langsung terunduh (paket `jspdf`).
- Data contoh invoice dan SQL contoh dihapus; kode mati dihapus.
- Booking: mobil dan sopir dicek ulang saat konfirmasi; batas angka harga, kas, dan aset; validasi tanggal pajak/STNK.
- `/api/data`: transaksi dikelompokkan per booking supaya tidak memindai semua transaksi untuk tiap booking.

## Belum diperiksa
- `src/app/api/bookings/route.js` (buat booking), `src/lib/server/areaPages.js`.
- Komponen tampilan admin: validasi form, pesan error, tampilan HP.
- Gaji sopir, evaluasi mobil, ekspor laporan booking.
- Uji di browser dan HP, serta di database MySQL asli.

## Perlu keputusan
- Admin (bukan Owner) saat ini boleh mengaktifkan/menonaktifkan unit dan menambah kategori. Apakah memang boleh?
- Route keuangan terlalu panjang; belum ada linter/formatter.
- `framer-motion`, `iconoir-react`, `@fortawesome/react-fontawesome` tidak dipakai di `src`.
- `npm audit`: 2 kerentanan terkait `postcss`. Jangan pakai `--force`.
