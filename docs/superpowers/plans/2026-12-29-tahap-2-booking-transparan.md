# Tahap 2 — Booking Transparan, Filter Armada, Tarif Admin, dan Halaman Syarat

## Tujuan

Semua unit aktif selalu tampil dan bisa diminta pada tanggal berapa pun tanpa diblokir status atau bentrok. Tanggal/jam hanya permintaan. Rincian biaya dihitung ulang di server memakai tarif dari admin. Harga kosong/0 tampil "Hubungi kami". Booking masuk berstatus "Menunggu Konfirmasi", lalu WhatsApp berisi kode booking, unit, jadwal, estimasi total, dan penjelasan bahwa ketersediaan dikonfirmasi admin sebelum pembayaran. Admin dapat mengonfirmasi/menolak, mencatat sumber unit milik sendiri/rekan, dan menawarkan unit pengganti. Ada halaman syarat dan tombol WhatsApp + "Cek harga" menempel di bawah layar ponsel.

## Batasan

- Tidak ada komentar di dalam kode (JS, JSX, CSS, SQL).
- Tidak menjanjikan "unit pasti ada" di teks publik mana pun.
- Migrasi SQL non-destruktif; tidak memindahkan tarif lama Rp 75.000 / Rp 150.000 ke database.
- Fitur admin, keuangan, invoice, dan laporan yang berjalan tetap dipertahankan.
- Tema terang default dan desain visual yang ada tidak dirombak.

## Task 1 — Tes dan helper tarif murni

- `src/lib/domain/pricing.js`: `positiveInt`, `formatTarif`, `priceLabel`, `computeBookingPrice`.
  - Sewa = tarif harian x hari, atau tarif per jam x jam.
  - Antar = `delivery_fee` bila addon `delivery` dipilih.
  - Supir = `driver_fee` x hari bila addon `driver` dan unit bukan "Dengan Supir"; bila unit "Dengan Supir", termasuk.
  - Deposit = `deposit_amount`.
  - Komponen 0/kosong yang dipilih/diperlukan membuat estimasi tidak lengkap dan tampil "Hubungi kami".
  - `estimated_price` = jumlah seluruh komponen bila lengkap, `null` bila belum lengkap.
- `src/lib/domain/business.js`: `BUSINESS_FIELDS`, `MONEY_FIELDS`, `parseMoney`, `parseBusinessData`, `serializeBusinessData`.
- `tests/pricing.test.mjs`, `tests/business.test.mjs`.

## Task 2 — Migrasi database v7 dan data server

- `database/migrasi-v7.sql`: tambah `units.hourly_price`; tambah `bookings.duration_unit`, `duration_value`, `rental_fee`, `delivery_fee`, `driver_fee`, `deposit_fee`; isi `duration_value` lama dari `duration`.
- Perbarui `database/schema.sql`.
- `src/lib/server/publicData.js` memakai `business.js` untuk field tarif.
- `tests/migration.test.mjs` menguji migrasi v7 non-destruktif dan tidak memuat 75000/150000.
- Terapkan migrasi ke database aktif.

## Task 3 — API booking menghitung ulang biaya di server

- `src/app/api/bookings/route.js` membaca unit + tarif dari DB, memanggil `computeBookingPrice`, mengabaikan angka biaya kiriman klien, menyimpan rincian biaya, `duration_unit`, `duration_value`, dan status `Pending`.
- `src/app/api/bookings/[id]/route.js` menghitung ulang saat unit diganti; konfirmasi mencatat sumber `unit sendiri` atau `rekanan` di riwayat; bentrok hanya ditolak untuk unit sendiri.
- `src/app/api/admin/[resource]/route.js` menerima harga unit 0/kosong, `hourly_price`, `service_type`, dan tarif bisnis numerik.

## Task 4 — Form booking, WhatsApp, dan halaman sukses

- `src/features/booking/BookingForm.jsx`: rincian biaya sewa/antar/supir/deposit/total dari `computeBookingPrice`; teks tanggal/jam hanya permintaan; label addon dinamis dari tarif admin; tidak ada nominal hardcoded.
- `src/features/booking/BookingSuccess.jsx`: rincian dari respons server, status Menunggu Konfirmasi, penjelasan konfirmasi admin, buka WhatsApp.
- `src/lib/utils/format.js`: `buildWhatsAppUrl` memuat kode booking, unit, jadwal, estimasi total, penjelasan ketersediaan dikonfirmasi admin sebelum pembayaran; `priceLabel` memakai "Hubungi kami"; `findSimilarUnits` tidak memfilter `availability_status`.
- `src/features/booking/WalkInForm.jsx` atau `src/features/admin/bookings/WalkInForm.jsx` memakai tarif admin, bukan 150000.
- `src/lib/data/mockData.js` menghapus nominal antar-jemput hardcoded.

## Task 5 — Katalog dan detail kendaraan

- `src/features/kendaraan/KendaraanCatalog.jsx`: pemisah Mobil/Motor; filter kategori, transmisi, kapasitas kursi, harga maksimal, dan jenis layanan; unit harga 0 tetap tampil.
- `src/features/kendaraan/kendaraanFilters.js`: batas bawah harga mencakup motor.
- `src/app/(public)/kendaraan/[slug]/page.js`: teks WA tidak menjanjikan ketersediaan, tautan syarat, harga 0 "Hubungi kami".
- Tombol WhatsApp + "Cek harga" menempel di ponsel: `src/components/layout/MobileActionBar.jsx` dipasang di `PublicShell`, dengan padding bawah dan penyesuaian tombol melayang.

## Task 6 — Halaman syarat dan SEO

- `src/app/(public)/syarat-ketentuan/page.js`: Server Component dengan metadata, canonical, breadcrumb, bagian dokumen, deposit, keterlambatan, pembatalan, BBM, kerusakan.
- `src/lib/seo/sitemap.js` menambah halaman syarat.
- Footer, detail unit, dan form booking menautkan halaman syarat.
- Tes `publicContent.test.mjs` dan `seo.test.mjs` diperbarui.

## Task 7 — Admin tarif, unit, dan booking

- `src/features/admin/overview/ContentTab.jsx` + `RentalContext.jsx`: input Tarif Antar-Jemput, Tarif Supir per Hari, Deposit.
- `src/features/admin/adminConfig.js` + `UnitFormModal.jsx` + `UnitsTab.jsx`: harga boleh 0, harga per jam, jenis layanan, tampilan "Hubungi kami".
- `src/features/admin/bookings/BookingDetailModal.jsx`: rincian biaya, tombol konfirmasi unit sendiri/rekanan, peringatan bentrok hanya admin, opsi tawarkan unit pengganti untuk booking Pending, riwayat sumber unit.
- `src/features/admin/bookings/BookingsTab.jsx`: penanda unit rekanan.

## Task 8 — Verifikasi akhir

- `node --test tests/*.test.mjs`.
- `npm run build`.
- Smoke test route publik + `/api/data` publik tanpa `availability_status`.
- Uji POST booking untuk memastikan perhitungan server dan status Pending (lalu bersihkan data uji).
- Lighthouse mobile halaman utama.
- Perbarui laporan akhir dan commit.
