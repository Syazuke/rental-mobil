export const EXPENSES = ["BBM", "Cuci", "Sewa unit rekanan", "Servis", "Gaji", "Pajak & STNK", "Asuransi", "Sewa Kantor", "Listrik & Internet", "Iklan", "Perlengkapan", "Bunga Angsuran", "Lain-lain"];
export const INCOME = ["DP", "Pelunasan"];
export const REFUNDS = ["Pengembalian DP", "Pengembalian Lebih Bayar"];
export const OTHER_IN = ["Jaminan Diterima", "Setoran Owner", "Saldo Awal"];
export const OTHER_OUT = ["Jaminan Dikembalikan", "Ambil Owner", "Angsuran Kendaraan", "Beli Kendaraan"];
export const OLD_DP = "DP Sebelum Sistem";
export const NON_CASH = [OLD_DP, "Uang Muka Hangus", "Utang Awal Kendaraan"];
export const CATEGORIES = ["Uang Muka Hangus", "Utang Awal Kendaraan", ...INCOME, OLD_DP, ...REFUNDS, ...EXPENSES, ...OTHER_IN, ...OTHER_OUT];
export const BOOKING_REQUIRED = [...INCOME, ...REFUNDS, OLD_DP, "Uang Muka Hangus", "Sewa unit rekanan", "Jaminan Diterima", "Jaminan Dikembalikan"];

// Uang keluar ke pelanggan dan uang milik Owner tidak boleh dicatat Admin.
export const OWNER_CATEGORIES = [...REFUNDS, OLD_DP, "Gaji", "Setoran Owner", "Saldo Awal", "Ambil Owner", "Angsuran Kendaraan", "Bunga Angsuran", "Uang Muka Hangus", "Utang Awal Kendaraan", "Beli Kendaraan"];

export function cashSign(category) {
  if (NON_CASH.includes(category)) return 0;
  return INCOME.includes(category) || OTHER_IN.includes(category) ? 1 : -1;
}

export function summarize(rows, month) {
  const s = { opening: 0, income: 0, expense: 0, other: 0, cash: 0, bank: 0, expenses: Object.fromEntries(EXPENSES.map((c) => [c, 0])) };
  for (const r of rows) {
    const period = r.trx_date.slice(0, 7);
    if (r.cancel_reason || period > month) continue;
    const value = cashSign(r.category) * r.amount;
    s[r.method === "Tunai" ? "cash" : "bank"] += value;
    if (period < month || r.category === "Saldo Awal") s.opening += value;
    else if (INCOME.includes(r.category) || REFUNDS.includes(r.category)) s.income += value;
    else if (EXPENSES.includes(r.category)) {
      s.expense -= value;
      s.expenses[r.category] -= value;
    } else s.other += value;
  }
  s.profit = s.income - s.expense;
  s.closing = s.cash + s.bank;
  return s;
}

export const payTotal = (p) => p.salary + p.allowance + p.bonus - p.deduction + (p.driver_pay || 0);

export function billing(booking, rows, extras = []) {
  const add = extras.find((e) => e.booking_id === booking.booking_id) || { extra: 0, partner_cost: 0, note: "" };
  let paid = 0;
  let partnerPaid = 0;
  let forfeited = 0;
  for (const r of rows) {
    if (r.cancel_reason || r.booking_id !== booking.booking_id) continue;
    if (INCOME.includes(r.category) || r.category === OLD_DP) paid += r.amount;
    if (r.category === "Uang Muka Hangus") forfeited += r.amount;
    if (r.category === "Sewa unit rekanan") partnerPaid += r.amount;
    if (REFUNDS.includes(r.category)) paid -= r.amount;
  }
  const status = booking.booking_status;
  const total = ["Confirmed", "Completed"].includes(status) ? booking.estimated_price + add.extra : status === "Pending" ? 0 : paid;
  const owed = ["Cancelled", "Rejected"].includes(status) ? 0 : Math.max(0, add.partner_cost - partnerPaid);
  return { total, paid, forfeited, due: Math.max(0, total - paid), extra: add.extra, note: add.note, partnerCost: add.partner_cost, owed };
}

// Urutan penagihan: terlambat kembali, sudah selesai, sedang jalan, lalu jadwal mendatang.
export function billUrgency(booking, overdue, today) {
  if (overdue) return { rank: 0, label: "Terlambat kembali" };
  if (booking.booking_status === "Completed") return { rank: 1, label: "Selesai, belum lunas" };
  if (booking.picked_up_at) return { rank: 2, label: "Sedang jalan" };
  if (booking.start_date <= today) return { rank: 3, label: "Jadwal ambil sudah tiba" };
  return { rank: 4, label: "Akan datang" };
}

// Urutan tampilan Buku Transaksi: tanggal terbaru di atas, lalu input terbaru.
export function sortTransactionsNewestFirst(rows) {
  return [...(rows || [])].sort(
    (a, b) =>
      String(b.trx_date || "").localeCompare(String(a.trx_date || "")) ||
      Number(b.id || 0) - Number(a.id || 0),
  );
}

export function periodsOf(rows, month) {
  const [y, m] = month.split("-").map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const date = (d) => `${month}-${String(d).padStart(2, "0")}`;
  const days = [...new Set(rows.filter((r) => !r.cancel_reason && r.trx_date.startsWith(month)).map((r) => r.trx_date))].sort();
  return {
    Harian: days.map((d) => [d.slice(8), d, d]),
    Mingguan: [1, 8, 15, 22, 29].filter((d) => d <= last).map((d, i) => [`Minggu ${i + 1}`, date(d), date(Math.min(d + 6, last))]),
    Bulanan: Array.from({ length: 12 }, (_, i) => {
      const key = `${y}-${String(i + 1).padStart(2, "0")}`;
      return [key.slice(5), `${key}-01`, `${key}-31`];
    }),
  };
}

export function recap(rows, periods) {
  return periods.map(([label, from, to]) => {
    let masuk = 0;
    let keluar = 0;
    for (const r of rows) {
      if (r.cancel_reason || r.trx_date < from || r.trx_date > to) continue;
      if (INCOME.includes(r.category)) masuk += r.amount;
      else if (REFUNDS.includes(r.category) || EXPENSES.includes(r.category)) keluar += r.amount;
    }
    return { label, "Uang Masuk": masuk, "Uang Keluar": keluar };
  });
}
