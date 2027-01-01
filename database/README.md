# Folder database

| Folder | Isi | Kapan dipakai |
|---|---|---|
| `migrations/` | Struktur tabel, berurutan | `npm run db:migrate` |
| `seeds/` | Data awal, hanya untuk database baru | `npm run db:seed` |
| `seeds/opsional/` | Foto katalog tambahan | Impor manual bila diperlukan |
| `legacy/` | Migrasi lama | Hanya untuk database yang strukturnya tertinggal |

Aturan:

- Jangan edit file migrasi yang sudah dijalankan. Buat file baru: `0002_nama_perubahan.sql`.
- Satu perubahan struktur per file. MariaDB tidak bisa membatalkan `ALTER TABLE` yang sudah jalan.
- Tulis migrasi agar aman diulang (`IF NOT EXISTS`).
- Data tidak ditaruh di `migrations/`.

## Database lama yang strukturnya tertinggal

`npm run db:migrate` akan berhenti dan menyebut kolom yang kurang. Backup dulu, lalu impor dari `legacy/`:
`finance.sql` bila tabel keuangan belum ada, `migrasi-v4.sql` bila kolom `bookings.nik` belum ada,
kemudian `migrasi-gabungan.sql`. Setelah itu jalankan lagi `npm run db:migrate`.
