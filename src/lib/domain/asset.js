import { EXPENSES } from "./finance.js";

export const plateKey = (p) => String(p || "").replace(/\s/g, "").toUpperCase();

export function depreciation(asset, month) {
  const [y, m] = month.split("-").map(Number);
  const [sy, sm] = asset.start_date.split("-").map(Number);
  const i = (y - sy) * 12 + m - sm;
  if (i < 0 || i >= asset.months) return 0;
  const base = asset.cost - asset.residual;
  const each = Math.floor(base / asset.months);
  return i === asset.months - 1 ? base - each * i : each;
}

export function unitProfit({ rows, bookings, extras = [], assets = [], month }) {
  const map = new Map();
  const get = (plate) => {
    const key = plateKey(plate);
    if (!map.has(key)) map.set(key, { plate: key, income: 0, cost: 0, depreciation: 0 });
    return map.get(key);
  };
  for (const b of bookings) {
    const date = b.returned_at?.slice(0, 10) || b.end_date;
    if (b.booking_status !== "Completed" || !date.startsWith(month) || !plateKey(b.plate_number)) continue;
    const extra = extras.find((e) => e.booking_id === b.booking_id);
    const unit = get(b.plate_number);
    unit.income += (Number(b.estimated_price) || 0) + (Number(extra?.extra) || 0);
    unit.cost += Number(extra?.partner_cost) || 0;
  }
  for (const r of rows) {
    if (r.cancel_reason || !r.trx_date.startsWith(month) || r.category === "Sewa unit rekanan" || !EXPENSES.includes(r.category)) continue;
    const plate = r.plate || bookings.find((b) => b.booking_id === r.booking_id)?.plate_number;
    if (plateKey(plate)) get(plate).cost += Number(r.amount);
  }
  for (const a of assets) {
    const value = depreciation(a, month);
    if (value) get(a.plate).depreciation += value;
  }
  return [...map.values()].map((u) => ({ ...u, profit: u.income - u.cost - u.depreciation })).sort((a, b) => b.profit - a.profit);
}
