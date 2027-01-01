# Panduan Komponen Bersama: Nama · NIK dan Warna Status

Dokumen ini untuk Orang 1 (data/server) dan Orang 2 (tampilan/form).

## 1. Aturan warna status

Satu sumber aturan: `src/lib/domain/status.js`

| Warna | Kapan dipakai | Contoh status |
| --- | --- | --- |
| Netral (putih di mode gelap, teks gelap + garis tepi di mode terang) | Menunggu, dikonfirmasi, berjalan | `Pending`, `Confirmed`, `booked`, `picked_up`, `unpaid` |
| Hijau | Selesai, lunas, unit aman | `Completed` + lunas, `returned`, `paid`, `active`, `available`, `sudah diperbaiki` |
| Merah | Telat, selesai tapi belum lunas, rusak belum diperbaiki | `overdue`, `Completed` + `Belum Bayar`/`DP`, `maintenance`, `belum diperbaiki` |
| Abu | Batal, ditolak | `Rejected`, `Cancelled`, `inactive`, `Uang Ditahan` |

Label teks status selalu tetap tampil. Jangan membuat warna status baru di komponen.

### Fungsi yang tersedia

- `getStatusTone(status, { paymentStatus, unpaid })` → `"neutral" | "success" | "danger" | "muted"`
- `getStatusBadgeClass(status, { paymentStatus, unpaid })` → kelas Tailwind lengkap (latar, teks, border)
- `getStatusToneClass(tone)` → kelas untuk tone tertentu
- `getRepairTone(repaired)` → `"success"` bila sudah diperbaiki, `"danger"` bila belum
- `getStatusLabel(status)` → label teks

## 2. Komponen `NamaNik`

Lokasi: `src/features/admin/components/NamaNik.jsx`

Props:

- `nama`: nama pelanggan
- `nik`: NIK **tersamar** dari server (`nik_masked`), bukan NIK penuh
- `phone`: nomor HP, dipakai bila NIK kosong
- `className`: opsional

Tampilan: `Nama · NIK ••••••••••••1234`, atau `Nama · 0812xxxx` bila NIK kosong.

## 3. Contoh untuk Orang 1 (data/server)

Jangan pernah mengirim NIK penuh ke daftar. Ambil NIK dari database hanya untuk disamarkan di server:

```js
import { maskNik } from "@/lib/domain/privacy";

// Contoh di route daftar booking
bookings: rows.map(({ id, created_at, nik, address, address_ktp, ...b }) => ({
  ...b,
  nik_masked: maskNik(nik),
}));
```

NIK penuh tetap boleh dikirim lewat endpoint detail booking (`/api/bookings/[id]/detail`) dan ekspor owner-only yang sudah ada. Daftar hanya memakai `nik_masked`.

## 4. Contoh untuk Orang 2 (tampilan/form)

Impor komponen dan sumber warna:

```jsx
import NamaNik from "@/features/admin/components/NamaNik";
import StatusBadge from "@/components/ui/StatusBadge";
import { getStatusBadgeClass, getRepairTone } from "@/lib/domain/status";
```

Daftar pelanggan:

```jsx
<NamaNik nama={b.customer_name} nik={b.nik_masked} phone={b.phone_number} />
```

Status booking + status pembayaran (otomatis merah bila selesai tapi belum lunas):

```jsx
<StatusBadge status={b.booking_status} paymentStatus={b.payment_status} />
```

Badge perbaikan kendaraan:

```jsx
<span
  className={`px-2 py-0.5 rounded-full text-xs font-bold border ${
    getStatusBadgeClass(b.vehicle_repaired ? "sudah diperbaiki" : "belum diperbaiki")
  }`}
>
  {b.vehicle_repaired ? "Sudah Diperbaiki" : "Belum Diperbaiki"}
</span>
```

Badge status unit/armada:

```jsx
<StatusBadge status={unit.availability_status} />
// "available" -> hijau, "rented" -> netral, "maintenance" -> merah
```

Jangan menulis warna status langsung dengan kelas seperti `bg-emerald-500` atau `text-red-400`; gunakan `StatusBadge` atau fungsi di atas. Jangan mengubah `BookingDetailModal.jsx`, `WalkInForm.jsx`, dan form sewa lain.

## Warna teks dan kontras (Tahap 3)

Semua teks minimal kontras 4,5:1 di mode terang dan gelap. Pakai token tema, bukan palet Tailwind langsung:

| Kebutuhan | Kelas token |
| --- | --- |
| Kode booking, pendapatan, tautan emas | `text-brand-text` (bukan `text-brand`) |
| Plat nomor / sopir / informasi berjalan | `text-info-text`, latar `bg-info-soft`, garis `border-info-border` |
| Tombol aksi solid biru | `bg-info-solid text-white` |
| Tombol bahaya / aksi telat | `bg-danger-solid text-white hover:bg-danger-solid-hover` |
| Peringatan bentrok / telat | `bg-danger-soft text-danger-text border-danger-border` |
| Selesai / lunas / aman | `bg-success-soft text-success-text border-success-border` |
| Grafik pendapatan & beban | `bg-success-solid` / `bg-danger-solid` atau `var(--theme-chart-revenue)` / `var(--theme-chart-expense)` |

`globals.css` hanya memuat override terbatas `.admin-shell` untuk kelas warna lama di file yang belum boleh disentuh (mis. `BookingDetailModal.jsx`). Jangan menambah kelas palet Tailwind baru di tampilan admin.

Catatan yang belum diperbaiki (sesuai batas file): tombol **"Konfirmasi — Unit Sendiri"** di `BookingDetailModal.jsx` memakai `bg-accent text-black`. Di mode terang `--theme-accent` bernilai gelap (`#111114`) sehingga teks hitam di atasnya tidak mencapai kontras 4,5:1. Perbaikan ditunda sampai pemilik file tersebut mengizinkan perubahan (ganti `text-black` menjadi `text-accent-fg`).
