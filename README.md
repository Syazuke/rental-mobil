# CV. ARSHAKA PUTRA PRATAMA FAMILY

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

### 3. Buat database kosong

Buka `http://localhost/phpmyadmin`, klik **New**, isi nama `rental_mobil`, pilih collation `utf8mb4_general_ci`, lalu klik **Create**. Tidak perlu impor file apa pun.

### 4. Buat `.env.local`, lalu isi database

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

Sesuaikan `DB_PORT` dan `DB_PASSWORD` dengan pengaturan MySQL Anda, lalu jalankan:

```bat
npm run db:migrate
npm run db:seed
```

`db:migrate` aman diulang setiap kali ada pembaruan. `db:seed` hanya untuk database baru. Penjelasan ada di `database/README.md`.

### 5. Akun owner dan admin

Tidak ada akun bawaan. Jalankan perintah di bawah dua kali: username `owner` dengan peran `owner`, lalu username `admin` dengan peran `admin`.

| Akses | Owner | Admin |
|---|---|---|
| Semua menu selain gaji, termasuk harga, koreksi, pembatalan, blacklist, aset, akuntansi, dan tutup buku | Ya | Ya |
| Penggajian dan transaksi Gaji | Ya | Tidak |
| Laba, kas, dan bank | Lengkap | Dihitung tanpa gaji |
| Saldo menurut sistem saat tutup kas | Ya | Tidak |
| Export Excel | Lengkap | Lengkap tanpa gaji |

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
| `vehicles` | Kendaraan per plat atau no. rangka |
| `finance_*` | Transaksi, gaji, aset, tutup kas, dan tutup buku |
| `customer_flags` | Catatan dan blacklist pelanggan |
| `audit_log` | Riwayat perubahan |
| `area_pages`, `testimonials` | Konten website |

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
| `Table ... doesn't exist` | `npm run db:migrate` belum dijalankan |
| `Gagal memuat data dari server` | Periksa pesan error di terminal `npm run dev` |
| `Terlalu banyak percobaan` | Tunggu 15 menit, atau kosongkan tabel `login_attempts` |