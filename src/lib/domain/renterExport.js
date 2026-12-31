import { readCheck } from "./unitCheck.js";

// Kolom data penyewa di lembar Pesanan (Export Excel owner).
export const RENTER_HEAD = ["NIK", "Alamat Tinggal", "Alamat KTP", "No. HP", "Plat", "Cek Unit", "Riwayat Merusak"];
export const RENTER_WIDTHS = [19, 34, 34, 15, 12, 30, 20];

export function renterCells(r) {
  if (!r) return RENTER_HEAD.map(() => "");
  return [
    r.nik, r.address, r.address_ktp, r.phone_number, r.plate_number,
    readCheck(r.damage_note || "").status === "belum" ? "Belum dicek" : r.damage_note,
    Number(r.damage_count) > 0 ? `Pernah, ${r.damage_count} kali` : "Tidak ada catatan",
  ];
}
