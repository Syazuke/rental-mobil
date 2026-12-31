import { buildStatements, COA } from "./akuntansi.js";
import { buildBoard } from "./armada.js";

const iso = (date) => date.toISOString().slice(0, 10);
const shift = (day, n) => iso(new Date(Date.parse(`${day}T00:00:00Z`) + n * 86400000));

export function monthlyResult(journal, month, count = 6) {
  const [y, m] = month.split("-").map(Number);
  return Array.from({ length: count }, (_, i) => {
    const key = iso(new Date(Date.UTC(y, m - count + i, 1))).slice(0, 7);
    const { revenue, expense } = buildStatements(journal, key);
    return { month: key, revenue, expense };
  });
}

export function expenseBreakdown(journal, month) {
  const { period } = buildStatements(journal, month);
  return Object.entries(period)
    .filter(([code, value]) => code.startsWith("5") && value > 0)
    .map(([code, value]) => ({ label: COA[code].replace("Beban ", ""), value }))
    .sort((a, b) => b.value - a.value);
}

export function usageAhead({ vehicles, bookings, now, days = 7 }) {
  return Array.from({ length: days }, (_, i) => {
    const day = shift(now.slice(0, 10), i);
    const board = buildBoard({ vehicles, bookings, month: day.slice(0, 7), now });
    const used = board.rows.filter((r) => r.cells[Number(day.slice(8)) - 1].state !== "free").length;
    return { day, used };
  });
}

export function popularUnits({ units, bookings, today, days = 30 }) {
  const from = shift(today, -days);
  const total = {};
  for (const b of bookings) {
    if (!["Confirmed", "Completed"].includes(b.booking_status) || b.start_date < from || b.start_date > today) continue;
    total[b.unit_id] = (total[b.unit_id] || 0) + 1;
  }
  return Object.entries(total)
    .map(([id, value]) => ({ label: units.find((u) => u.unit_id === id)?.unit_name || id, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
}
