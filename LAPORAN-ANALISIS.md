# Laporan Analisis dan Perbaikan Rental Mobil

Diuji pada MariaDB asli dengan server Next.js (Linux), lewat API dan browser (laptop dan HP). Data uji dibuat sendiri, bukan data Anda.

## 1. Kondisi sekarang

**Berjalan:** booking website dan pesanan di tempat, konfirmasi/tolak/batal, unit rekanan, serah terima dan pengembalian, papan armada, transaksi, buku besar, tutup kas dan tutup buku, akuntansi, penggajian sopir, export Excel.

**Tidak diuji:** cetak invoice, halaman publik dan halaman area, evaluasi mobil, pemakaian di Windows/XAMPP.

**Belum ada:**
- Input jam kembali sebenarnya. Tombol Dikembalikan memakai jam saat ditekan.
- Denda telat otomatis. Harga tidak bertambah kecuali jadwal diperpanjang atau denda diisi manual.

## 2. Bug yang ditemukan dan sudah diperbaiki

| # | Risiko | Masalah | Sekarang |
|---|---|---|---|
| 1 | Kritis | Pasang baru sesuai panduan: halaman keuangan owner, catat transaksi/DP, dan Garasi error 500 karena kolom dan tabel kurang | Masuk ke `migrasi-gabungan.sql` |
| 2 | Uang | Harga dan denda sewa di bulan yang sudah ditutup masih bisa diubah, sehingga laporan lama ikut berubah | Ditolak |
| 3 | Jadwal | Perpanjangan sewa tanpa plat bisa menabrak booking orang lain | Ditolak |
| 4 | Data | Pesanan identik bisa tersimpan dua kali | Ditolak; admin bisa sengaja membuat yang kedua |
| 5 | Data | Salah tekan Dikembalikan, Mulai Sewa, atau Batalkan tidak bisa dikoreksi | Tombol koreksi khusus owner, wajib alasan |
| 6 | Data | Nama, nomor WA, dan tanggal mulai tidak bisa diubah (perubahan diabaikan diam-diam) | Bisa, tercatat di riwayat |
| 7 | Data | Sewa bisa dimulai sebelum tanggalnya (diuji: 20 hari lebih awal) | Ditolak |
| 8 | Uang | Pelunasan bisa lebih kecil dari sisa | Ditolak, pakai DP |
| 9 | Uang | Booking batal yang uangnya masih ditahan tampil "Lunas" | "Uang Ditahan", muncul di Perlu Ditindaklanjuti |
| 10 | Uang | Denda pada booking batal diterima tetapi tidak dihitung | Ditolak |
| 11 | Data | Booking yang belum diserahkan tampil sebagai "belum dikembalikan" | Pesan terpisah: mobil jalan atau batal? |
| 12 | Waktu | Di hosting berzona UTC, jam catatan akan bergeser 7 jam (dari pembacaan kode) | Koneksi database dikunci ke WIB |

## 3. Skenario

| Skenario | Hasil setelah perbaikan |
|---|---|
| Input ganda | Booking identik dan transaksi sama dalam 60 detik ditolak. **Pengeluaran sama yang diinput lagi setelah 60 detik tetap masuk.** |
| Jadwal bentrok | Ditolak saat konfirmasi, perpanjang, geser tanggal, dan buka kembali |
| DP dan pelunasan | Tidak bisa melebihi sisa; tidak bisa bayar bila harga Rp0 atau booking batal |
| Pembatalan | Alasan wajib; pengembalian dan uang hangus hanya owner, tidak bisa melebihi yang dibayar |
| Terlambat | Tampil di peringatan dan papan armada; denda diisi manual |
| Sewa rekanan | Tarif hanya diisi owner; bayar rekanan tidak bisa melebihi utang |
| Koreksi | Transaksi dibatalkan dengan alasan (admin: miliknya, hari itu); status dikoreksi owner |

## 4. Keuangan

- Kas akhir sama persis antara jumlah mentah database, Ringkasan, Buku Besar, dan Akuntansi.
- Rumus di file Excel dihitung ulang dengan LibreOffice: tidak ada selisih dengan aplikasi.
- Neraca seimbang.
- **Laba di Ringkasan dan di Akuntansi memang berbeda.** Ringkasan menghitung saat uang diterima. Akuntansi menghitung saat mobil kembali.
- **Piutang juga berbeda.** Tagihan memasukkan sewa yang belum selesai; neraca tidak.
- Owner perlu memutuskan angka mana yang jadi "laba resmi".

## 5. UI/UX

- Ditambah: kotak Pembayaran di detail booking (tagihan, dibayar, sisa, Catat bayar). Sebelumnya harus pindah ke menu Transaksi.
- Ditambah: sisa tagihan di daftar booking, peringatan sisa saat menandai Dikembalikan, daftar Perlu Ditindaklanjuti (uang batal, jaminan belum kembali).
- Masih bisa diperbaiki: form pesanan di tempat panjang di HP, detail booking perlu banyak gulir, tanggal tampil format 2026-12-29.

## Cara memasang

1. Cadangkan database dan folder proyek.
2. Salin isi zip ke folder proyek. `.env.local` Anda tidak ikut di zip.
3. Impor `database/migrasi-gabungan.sql` lewat phpMyAdmin. Aman diulang.
4. Jalankan `npm run dev`.

## Saran berikutnya

1. Jam kembali sebenarnya dan usulan denda otomatis (aturan nominal dari owner).
2. Peringatan pengeluaran yang sama di hari yang sama.
3. Simpan pesanan di tempat dalam satu langkah. Sekarang tiga langkah (buat, konfirmasi, bayar), jadi bisa berhenti di tengah.
4. Ganti password sebelum dipakai sungguhan.
