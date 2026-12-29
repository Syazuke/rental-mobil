# Cara memasang

Cadangkan database dan kode terlebih dahulu. Salin isi zip ini ke folder proyek (timpa berkas yang sama).

## 1. File .env.local
Salin `.env.example` menjadi `.env.local` di folder utama proyek (sejajar `package.json`).
Di Windows, pastikan namanya bukan `.env.local.txt`.
Untuk XAMPP bawaan: DB_USER=root dan DB_PASSWORD kosong. Sesuaikan DB_PORT bila berbeda.

## 2. Database
Impor lewat phpMyAdmin, berurutan.

Database baru (buat dulu `rental_mobil`):
schema.sql, seed.sql, finance.sql, migrasi-v4.sql, migrasi-v5.sql, migrasi-v6.sql, migrasi-v7.sql, kendaraan-dari-papan.sql

Database yang sudah dipakai: hanya yang belum pernah diimpor, mulai dari
migrasi-v5.sql (bila kolom `role` belum ada di `admin_users`), lalu migrasi-v6.sql, migrasi-v7.sql, migrasi-v8.sql untuk halaman area, migrasi-v9.sql untuk slug unit, tarif per jam, dan rincian biaya booking, lalu kendaraan-dari-papan.sql.
migrasi-v7.sql dan migrasi-v9.sql hanya boleh dijalankan sekali.

## 3. Akun dan peran
Peran tidak punya tabel sendiri. Peran adalah kolom `role` di tabel `admin_users`.

    npm install
    node --env-file=.env.local scripts/create-admin.mjs

Jalankan dua kali: username `owner` dengan peran `owner`, lalu username `admin` dengan peran `admin`.
Jangan kosongkan peran saat membuat akun owner, karena akun baru otomatis menjadi admin.
Password minimal 10 karakter dan harus berbeda.

Bila `admin_users` sudah berisi akun lama, ganti password `owner` dan `admin` dengan perintah yang sama.

## 4. Jalankan
    npm run dev
Login di http://localhost:3000/admin/login

## 5. Data kendaraan
Cocokkan daftar plat (dibaca dari foto papan) dan isi nomor rangka dari STNK:
    UPDATE vehicles SET chassis='...' WHERE plate='...';
    UPDATE vehicles SET ownership='Titipan' WHERE plate='...';   (atau 'Rekanan')

Riwayat perubahan: SELECT * FROM audit_log ORDER BY id DESC;
Jalankan berdampingan dengan buku sekitar satu bulan sebelum buku dihentikan.
