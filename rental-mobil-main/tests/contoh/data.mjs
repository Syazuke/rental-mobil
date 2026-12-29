const d = (n) => `2026-12-${String(n).padStart(2, "0")}`;
const sewa = (id, unit, plate, from, to, price, status, o = {}) => ({ booking_id: id, customer_name: `CONTOH ${id}`, phone_number: "080000000000", unit_id: unit, plate_number: plate, start_date: d(from), end_date: d(to), start_time: "08:00", end_time: "08:00", duration: Math.max(1, to - from), estimated_price: price, booking_status: status, picked_up_at: ["Completed"].includes(status) ? `${d(from)} 08:00:00` : null, returned_at: null, driver_name: "", ...o });
let n = 90000;
const trx = (category, amount, day, booking = null, method = "Transfer", o = {}) => ({ id: ++n, trx_date: d(day), category, amount, booking_id: booking, method, description: "CONTOH", created_by: "contoh", cancel_reason: null, ...o });

export const bookings = [
  sewa("CTH-01", "UNT-004", "Z1167IN", 2, 4, 1600000, "Completed"),
  sewa("CTH-02", "UNT-005", "Z1167IK", 20, 22, 1400000, "Confirmed"),
  sewa("CTH-03", "UNT-008", "Z7116TA", 8, 9, 900000, "Cancelled"),
  sewa("CTH-04", "UNT-018", "D1285AJH", 5, 6, 600000, "Cancelled"),
  sewa("CTH-05", "UNT-017", "Z1897PD", 10, 15, 2000000, "Completed", { returned_at: "2026-12-12 10:00:00" }),
  sewa("CTH-06", "UNT-016", "Z1291PI", 24, 26, 800000, "Confirmed", { picked_up_at: "2026-12-24 08:00:00" }),
  sewa("CTH-07", "UNT-015", "Z1458PI", 14, 16, 700000, "Completed"),
  sewa("CTH-08", "UNT-013", "Z1372PD", 18, 19, 300000, "Completed", { driver_name: "Sopir Contoh" }),
  sewa("CTH-09", "UNT-012", "B2394PFY", 29, 31, 1000000, "Pending"),
];

export const extras = [
  { booking_id: "CTH-01", extra: 150000, partner_cost: 0 },
  { booking_id: "CTH-07", extra: 0, partner_cost: 500000 },
];

export const rows = [
  trx("Saldo Awal", 5000000, 1, null, "Tunai"),
  trx("Saldo Awal", 10000000, 1),
  trx("DP", 500000, 1, "CTH-01"),
  trx("Pelunasan", 1100000, 2, "CTH-01", "Tunai"),
  trx("DP", 400000, 15, "CTH-02"),
  trx("DP", 300000, 6, "CTH-03"),
  trx("Pengembalian DP", 300000, 7, "CTH-03"),
  trx("DP", 200000, 4, "CTH-04"),
  trx("Pelunasan", 2000000, 10, "CTH-05"),
  trx("Jaminan Diterima", 500000, 24, "CTH-06", "Tunai"),
  trx("DP", 800000, 24, "CTH-06"),
  trx("Sewa unit rekanan", 500000, 13, "CTH-07"),
  trx("BBM", 150000, 3, "CTH-01", "Tunai"),
  trx("Cuci", 50000, 4, null, "Tunai"),
  trx("Servis", 1200000, 11),
  trx("Gaji", 1500000, 28),
  trx("Angsuran Kendaraan", 4547300, 25),
  trx("Setoran Owner", 2000000, 2),
  trx("Ambil Owner", 1000000, 27),
  trx("BBM", 999000, 9, null, "Tunai", { cancel_reason: "salah input" }),
];
