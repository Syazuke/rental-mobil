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
  const start = `${booking.start_date} ${booking.start_time || "00:00"}`;
  const end = `${booking.end_date} ${booking.end_time || "23:59"}`;
  const others = bookings.filter((b) => {
    if (b.booking_id === booking.booking_id || b.unit_id !== booking.unit_id) return false;
    if (b.booking_status !== "Confirmed" || (b.history || []).some((h) => h.partner || h.unit_source === "partner")) return false;
    let until = `${b.end_date} ${b.end_time || "23:59"}`;
    if (b.picked_up_at && until < now) until = now;
    return `${b.start_date} ${b.start_time || "00:00"}` < end && start < until;
  });
  const capacity = Math.max(1, (unit?.vehicles || []).filter((v) => v.ownership !== "Rekanan").length);
  return others.length >= capacity ? others[0] : null;
}
