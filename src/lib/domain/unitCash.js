import { EXPENSES, INCOME, REFUNDS } from "./finance.js";
import { plateKey } from "./armada.js";

// Uang masuk dan keluar satu unit: lewat kode booking atau plat. Biaya tanpa keduanya (gaji, kantor) tidak dibagi.
export function unitCash({ unit, bookings, rows, first, last }) {
  const own = new Map(bookings.filter((b) => b.unit_id === unit.unit_id).map((b) => [b.booking_id, b]));
  const plates = new Map((unit.vehicles || []).map((v) => [plateKey(v.plate), v.plate]));
  const total = { income: 0, expense: 0 };
  const perPlate = new Map([...plates.values()].map((p) => [p, { plate: p, income: 0, expense: 0 }]));
  const list = [];
  for (const r of rows) {
    const month = r.trx_date.slice(0, 7);
    const sign = INCOME.includes(r.category) ? 1 : REFUNDS.includes(r.category) || EXPENSES.includes(r.category) ? -1 : 0;
    if (!sign || r.cancel_reason || month < first || month > last) continue;
    const booking = own.get(r.booking_id);
    const byPlate = plates.get(plateKey(r.plate || ""));
    if (!booking && !byPlate) continue;
    const plate = plates.get(plateKey(booking?.plate_number || "")) || byPlate || "Tanpa plat";
    const row = perPlate.get(plate) || { plate, income: 0, expense: 0 };
    const key = EXPENSES.includes(r.category) ? "expense" : "income";
    const value = key === "expense" ? r.amount : sign * r.amount;
    total[key] += value;
    row[key] += value;
    perPlate.set(plate, row);
    list.push({ ...r, plate, value: sign * r.amount });
  }
  list.sort((a, b) => b.trx_date.localeCompare(a.trx_date) || b.id - a.id);
  return { ...total, net: total.income - total.expense, plates: [...perPlate.values()], rows: list };
}
