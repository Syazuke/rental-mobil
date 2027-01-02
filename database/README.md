# Folder database

| Folder | Isi | Kapan dipakai |
|---|---|---|
| `migrations/` | Struktur tabel, berurutan | `npm run db:migrate` |
| `seeds/` | Data awal, hanya untuk database baru | `npm run db:seed` |
| `seeds/opsional/` | Foto katalog tambahan | Impor manual bila diperlukan |

Aturan:

- Jangan edit file migrasi yang sudah dijalankan. Buat file baru: `0002_nama_perubahan.sql`.
- Satu perubahan struktur per file. MariaDB tidak bisa membatalkan `ALTER TABLE` yang sudah jalan.
- Tulis migrasi agar aman diulang (`IF NOT EXISTS`).
- Data tidak ditaruh di `migrations/`.

## Setup lokal (database baru)

1. Buat database kosong `rental_mobil` di MariaDB/MySQL.
2. Salin `.env.example` menjadi `.env.local`, lalu sesuaikan akun database.
3. `npm install`
4. `npm run db:migrate`
5. `npm run db:seed` (lewati bila ingin tabel tetap kosong)
6. `node --env-file=.env.local scripts/create-admin.mjs`
7. `npm run dev`
