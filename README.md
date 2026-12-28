# cv.arshakarentcar

Website rental mobil berbasis Next.js (App Router), Tailwind CSS v4, dan MySQL.

## Kebutuhan

- Node.js 20.6 atau lebih baru
- XAMPP (MySQL/MariaDB dan phpMyAdmin)

## Setup Lokal

### 1. Install dependensi

```bat
npm install
```

### 2. Jalankan MySQL

Buka XAMPP Control Panel, lalu klik **Start** pada **Apache** dan **MySQL**.

### 3. Buat database

1. Buka `http://localhost/phpmyadmin`. Jika Apache memakai port lain, sertakan port tersebut, misalnya `http://localhost:8080/phpmyadmin`.
2. Klik **New**, isi nama `rental_mobil`, pilih collation `utf8mb4_general_ci`, lalu klik **Create**.
3. Pilih database `rental_mobil`, buka tab **Import**, lalu impor `database/schema.sql`.
4. Ulangi **Import** untuk `database/seed.sql` (data awal unit, kategori, dan info usaha).

5. Impor berurutan: `database/finance.sql`, `database/migrasi-v4.sql`, lalu `database/migrasi-v5.sql`. Untuk database yang sudah berjalan, cukup impor `migrasi-v5.sql`.

Tanpa `seed.sql`, website tampil kosong sampai data diisi lewat halaman admin.

### 4. Buat file `.env.local`

Buat file `.env.local` di folder utama proyek:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=rental_mobil
DB_SSL=false
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_WHATSAPP_NUMBER=6281234567890
```

Sesuaikan `DB_PORT` dan `DB_PASSWORD` dengan pengaturan MySQL Anda.

### 5. Akun owner dan admin

`migrasi-v5.sql` membuat dua akun awal. Segera ganti password keduanya dengan perintah di bawah.

| Username | Password awal |
|---|---|
| `owner` | `Owner@Arshaka2026` |
| `admin` | `Admin@Arshaka2026` |

| Akses | Owner | Admin |
|---|---|---|
| Booking, unit, kategori, konten, transaksi, tagihan, evaluasi mobil | Ya | Ya |
| Ringkasan laba dan grafik keuangan | Ya | Tidak |
| Penggajian | Ya | Tidak |
| Export Excel | Lengkap, termasuk laba dan gaji | Booking, transaksi, dan pesanan tanpa gaji dan laba |

```bat
node --env-file=.env.local scripts/create-admin.mjs
```

Username minimal 3 karakter dan password minimal 10 karakter. Ketikan password tidak ditampilkan di layar.

Untuk mengganti password, jalankan perintah yang sama dengan username yang sama.

### 6. Jalankan website

```bat
npm run dev
```

- Website: `http://localhost:3000`
- Login admin: `http://localhost:3000/admin/login`

## Struktur Database

| Tabel | Isi |
|---|---|
| `categories` | Kategori kendaraan |
| `units` | Data kendaraan |
| `bookings` | Data pemesanan |
| `business_settings` | Info usaha |
| `admin_users` | Akun admin |
| `admin_sessions` | Sesi login admin |
| `login_attempts` | Pembatasan percobaan login |

## Keamanan Login

- Password disimpan sebagai hash scrypt dengan salt.
- Sesi memakai cookie `httpOnly` yang berlaku 8 jam.
- Setelah 5 kali gagal, login dikunci sementara selama 15 menit.
- File `.env.local` berisi data rahasia dan tidak boleh di-commit.

## Masalah Umum

| Pesan | Penyebab dan solusi |
|---|---|
| `ECONNREFUSED` | MySQL belum di-Start, atau `DB_PORT` salah |
| `Access denied for user` | `DB_USER` atau `DB_PASSWORD` salah |
| `Unknown database` | Database `rental_mobil` belum dibuat |
| `Table ... doesn't exist` | `schema.sql` belum diimpor |
| `Gagal memuat data dari server` | Periksa pesan error di terminal `npm run dev` |
| `Terlalu banyak percobaan` | Tunggu 15 menit, atau kosongkan tabel `login_attempts` |