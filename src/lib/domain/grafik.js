import { bookingHours, toDays } from "./unitReport.js";
import { isPartnerHistory } from "./partner.js";
import { buildStatements, COA } from "./akuntansi.js";
import { buildBoard, plateKey } from "./armada.js";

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

// Booking terkonfirmasi yang platnya belum diisi tetap memakai satu mobil.
export function unplatedCount({ vehicles, bookings, day }) {
  const plates = new Set(vehicles.map((v) => plateKey(v.plate)));
  const units = new Set(vehicles.map((v) => v.unit_id));
  return bookings.filter((b) => b.booking_status === "Confirmed" && !plates.has(plateKey(b.plate_number))
    && units.has(b.unit_id) && !isPartnerHistory(b.history || []) && b.start_date <= day && b.end_date >= day).length;
}

export function usageAhead({ vehicles, bookings, now, days = 7 }) {
  return Array.from({ length: days }, (_, i) => {
    const day = shift(now.slice(0, 10), i);
    const board = buildBoard({ vehicles, bookings, month: day.slice(0, 7), now });
    const used = board.rows.filter((r) => r.cells[Number(day.slice(8)) - 1].state !== "free").length;
    return { day, used: Math.min(vehicles.length, used + unplatedCount({ vehicles, bookings, day })) };
  });
}

export function popularUnits({ units, bookings, today, days = 30 }) {
  const from = shift(today, -days);
  const total = {};
  const hours = {};
  for (const b of bookings) {
    if (!["Confirmed", "Completed"].includes(b.booking_status) || b.start_date < from || b.start_date > today) continue;
    total[b.unit_id] = (total[b.unit_id] || 0) + 1;
    hours[b.unit_id] = (hours[b.unit_id] || 0) + bookingHours(b);
  }
  // Semua unit aktif ikut tampil, termasuk yang belum pernah disewa.
  const ids = new Set([...units.filter((u) => u.active).map((u) => u.unit_id), ...Object.keys(total)]);
  return [...ids]
    .map((id) => ({ label: units.find((u) => u.unit_id === id)?.unit_name || id, value: total[id] || 0, days: toDays(hours[id] || 0) }))
    .sort((a, b) => b.days - a.days || b.value - a.value || a.label.localeCompare(b.label));
}
