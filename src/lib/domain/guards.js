import { fitsFleet, toSlot } from "./capacity.js";
import { isPartnerHistory } from "./partner.js";

// Aturan pengaman uang. Fungsi murni supaya bisa diuji tanpa database.
const active = (rows) => rows.filter((r) => !r.cancel_reason);
const sum = (rows, categories) => active(rows).filter((r) => categories.includes(r.category)).reduce((n, r) => n + Number(r.amount), 0);

export const depositHeld = (rows) => sum(rows, ["Jaminan Diterima"]) - sum(rows, ["Jaminan Dikembalikan"]);

const paidNet = (rows) => sum(rows, ["DP", "Pelunasan", "DP Sebelum Sistem"]) - sum(rows, ["Pengembalian DP", "Pengembalian Lebih Bayar", "Uang Muka Hangus"]);

// Pembatalan tidak boleh membuat saldo booking (pembayaran atau jaminan) menjadi minus.
export function breaksBalance(rows, id) {
  const after = rows.filter((r) => r.id !== id);
  return paidNet(after) < 0 || depositHeld(after) < 0;
}

// Admin hanya boleh membatalkan catatannya sendiri di hari yang sama.
export const adminMayCancel = (row, username, today) => row.created_by === username && String(row.created_at).slice(0, 10) === today;

// Harga mengikuti hari yang sudah ditagih, supaya perpendek lalu perpanjang tidak menagih dua kali.
export function rentalDays({ oldDuration, billed, extended, priceChanged }) {
  if (priceChanged) return { duration: billed, extra: 0 };
  const extra = extended ? Math.max(0, billed - oldDuration) : 0;
  return { duration: oldDuration + extra, extra };
}

// Sewa per jam ditagih per jam tambahan. Jumlah jam tertagih tidak turun saat jadwal dipendekkan
// (kecuali Owner mengubah harga), supaya perpendek lalu perpanjang tidak menagih dua kali.
export function rentalHours({ oldHours, billed, priceChanged }) {
  if (priceChanged) return { hours: billed, extra: 0 };
  const extra = Math.max(0, billed - oldHours);
  return { hours: oldHours + extra, extra };
}

// Sama dengan aturan server: bentrok bila semua kendaraan model ini terpakai pada jam tersebut.
export function findFleetConflict(bookings, booking, unit) {
  const now = new Date().toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" }).slice(0, 16);
  const others = bookings
    .filter((b) => b.booking_id !== booking.booking_id && b.unit_id === booking.unit_id && b.booking_status === "Confirmed" && !isPartnerHistory(b.history || []))
    .map((b) => ({ ...toSlot(b, now), booking: b }));
  const plates = (unit?.vehicles || []).filter((v) => v.ownership !== "Rekanan").map((v) => v.plate);
  const target = toSlot(booking, now);
  if (fitsFleet(target, others, plates)) return null;
  return others.find((o) => o.start < target.end && target.start < o.end)?.booking || null;
}
