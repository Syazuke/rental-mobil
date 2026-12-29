export const DRIVER_DAY_RATE = 300000;

export const driverKey = (name) => String(name || "").trim().replace(/\s+/g, " ").toLowerCase();
const periodEnd = (period) => `${period}-31`;

// Perjalanan yang boleh dibayar: sudah dikembalikan, sudah pernah berangkat, belum pernah dibayar.
// Perjalanan bulan lalu yang belum dibayar ikut terbawa.
export function unpaidTrips(bookings, paidIds, name, period) {
  return bookings.filter((b) => b.booking_status === "Completed" && b.picked_up_at && driverKey(b.driver_name) === driverKey(name) && b.end_date <= periodEnd(period) && !paidIds.has(b.booking_id));
}

export function driverHonor(bookings, paidIds, name, period) {
  const trips = unpaidTrips(bookings, paidIds, name, period);
  const days = trips.reduce((n, b) => n + Number(b.duration), 0);
  return { trips: trips.length, days, pay: days * DRIVER_DAY_RATE, ids: trips.map((b) => b.booking_id) };
}

// Hanya gaji yang transaksinya masih aktif yang dianggap sudah membayar perjalanan.
export const paidTripIds = (payroll, isPaid) => new Set(payroll.filter(isPaid).flatMap((p) => String(p.trip_ids || "").split(",").filter(Boolean)));

export function driverRecap(bookings, period) {
  const map = new Map();
  for (const b of bookings) {
    if (!driverKey(b.driver_name) || !b.picked_up_at || ["Cancelled", "Rejected"].includes(b.booking_status) || !b.end_date.startsWith(period)) continue;
    const r = map.get(driverKey(b.driver_name)) || { name: b.driver_name.trim(), trips: 0, days: 0, running: 0 };
    if (b.booking_status === "Completed") { r.trips += 1; r.days += Number(b.duration); } else r.running += 1;
    map.set(driverKey(b.driver_name), r);
  }
  return [...map.values()].map((r) => ({ ...r, pay: r.days * DRIVER_DAY_RATE }));
}
