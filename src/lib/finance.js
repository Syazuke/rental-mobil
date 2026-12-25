export const EXPENSES = ["BBM", "Cuci", "Sewa unit rekanan", "Servis", "Gaji"];
const INCOME = ["DP", "Pelunasan"];
const REFUNDS = ["Pengembalian DP", "Pengembalian Lebih Bayar"];
const OTHER_IN = ["Jaminan Diterima", "Setoran Owner", "Saldo Awal"];
const OTHER_OUT = ["Jaminan Dikembalikan", "Ambil Owner"];
export const OLD_DP = "DP Sebelum Sistem";
export const CATEGORIES = [...INCOME, OLD_DP, ...REFUNDS, ...EXPENSES, ...OTHER_IN, ...OTHER_OUT];
export const BOOKING_REQUIRED = [...INCOME, ...REFUNDS, OLD_DP, "Sewa unit rekanan"];

export function cashSign(category) {
  if (category === OLD_DP) return 0;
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

export const payTotal = (p) => p.salary + p.allowance + p.bonus - p.deduction;

export function billing(booking, rows, extras = []) {
  const add = extras.find((e) => e.booking_id === booking.booking_id) || { extra: 0, partner_cost: 0, note: "" };
  let paid = 0;
  let partnerPaid = 0;
  for (const r of rows) {
    if (r.cancel_reason || r.booking_id !== booking.booking_id) continue;
    if (INCOME.includes(r.category) || r.category === OLD_DP) paid += r.amount;
    if (r.category === "Sewa unit rekanan") partnerPaid += r.amount;
    if (REFUNDS.includes(r.category)) paid -= r.amount;
  }
  const status = booking.booking_status;
  const total = ["Confirmed", "Completed"].includes(status) ? booking.estimated_price + add.extra : status === "Pending" ? 0 : paid;
  const owed = ["Cancelled", "Rejected"].includes(status) ? 0 : Math.max(0, add.partner_cost - partnerPaid);
  return { total, paid, due: Math.max(0, total - paid), extra: add.extra, note: add.note, partnerCost: add.partner_cost, owed };
}
