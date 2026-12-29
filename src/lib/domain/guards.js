// Aturan pengaman uang. Fungsi murni supaya bisa diuji tanpa database.
const active = (rows) => rows.filter((r) => !r.cancel_reason);
const sum = (rows, categories) => active(rows).filter((r) => categories.includes(r.category)).reduce((n, r) => n + Number(r.amount), 0);

export const depositHeld = (rows) => sum(rows, ["Jaminan Diterima"]) - sum(rows, ["Jaminan Dikembalikan"]);

const paidNet = (rows) => sum(rows, ["DP", "Pelunasan", "DP Sebelum Sistem"]) - sum(rows, ["Pengembalian DP", "Pengembalian Lebih Bayar"]);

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
