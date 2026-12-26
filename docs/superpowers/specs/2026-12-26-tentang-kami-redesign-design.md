# Desain Ulang Halaman Tentang Kami cv.arshakarentcar

Tanggal: 2026-12-26
Status: Disetujui

## Tujuan

Mengganti halaman Tentang Kami menjadi halaman editorial yang mengikuti struktur dan ritme visual referensi Indorent, dengan identitas cv.arshakarentcar: palet emas-hitam yang mengikuti mode terang/gelap situs.

## Kebutuhan

- Pengunjung memahami siapa cv.arshakarentcar, layanan yang tersedia, arah usaha, dan cara menghubungi.
- Konten faktual yang belum tersedia tidak dikarang; gunakan penanda yang mudah diganti.
- Seluruh konten halaman dapat disunting dari satu objek data.

## Di Luar Lingkup

- Tidak ada perubahan skema database atau panel admin.
- Tidak ada perubahan pada Navbar, Footer, atau halaman lain.
- Tidak ada integrasi peta atau formulir baru.

## Keputusan Desain

- Urutan bagian: hero gelap dengan ringkasan perusahaan, cerita perusahaan dua kolom dengan foto, strip layanan, kutipan, visi dan misi, timeline perjalanan usaha, CTA kontak dengan kartu WhatsApp dan telepon.
- Tipografi: heading serif untuk judul editorial, sans-serif untuk isi.
- Warna mengikuti token tema situs sehingga mode terang dan gelap tetap konsisten.
- Data yang sudah tersedia di aplikasi dipakai langsung: nama usaha, alamat, telepon, WhatsApp, jam operasional, area layanan, kategori, jumlah armada, dan daftar layanan.
- Tahun berdiri, statistik, visi, misi, dan milestone memakai nilai awal yang jelas dan terkumpul di berkas konten agar mudah disesuaikan.
- CTA memakai nomor WhatsApp dan telepon dari data bisnis; tombol pemesanan membuka modal booking yang sudah ada.

## Pendekatan

1. Halaman statis dengan konten di dalam komponen. Cepat, tetapi sulit disunting pemilik usaha.
2. Konten di berkas data terpisah, komponen hanya merender. Dipilih karena sesuai permintaan untuk menyesuaikan konten kemudian tanpa mengubah struktur.
3. Konten dikelola lewat database/admin. Ditolak karena menambah skema dan lingkup pekerjaan yang tidak diminta.

## Catatan Implementasi

- Tambahkan font display melalui `next/font/google` di layout.
- Ganti isi `src/app/tentang-kami/page.js` dan tambahkan berkas konten halaman.
- Gunakan gambar armada yang sudah tersedia di `public/images`.
- Verifikasi dengan build produksi.
