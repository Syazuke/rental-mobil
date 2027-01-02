import { fitsFleet, toSlot } from "@/lib/domain/capacity";
import { HttpError } from "@/lib/server/http";
import { isPartner } from "@/lib/server/schedule";

export const jakartaNow = () => new Date().toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" }).slice(0, 16);

// Booking lain yang waktunya bertumpuk. Kendaraan yang belum kembali dianggap masih keluar.
export async function overlapping(conn, id, column, value, start, end) {
  const [rows] = await conn.execute(
    `SELECT booking_id, history FROM bookings WHERE ${column} = ? AND booking_status = 'Confirmed' AND booking_id <> ? AND CONCAT(start_date, ' ', start_time) < ? AND IF(picked_up_at IS NOT NULL, GREATEST(CONCAT(end_date, ' ', end_time), ?), CONCAT(end_date, ' ', end_time)) > ? FOR UPDATE`,
    [value, id, end, jakartaNow(), start]
  );
  return rows;
}

export async function assertCapacity(conn, id, unitId, start, end, plate = "") {
  const [rows] = await conn.execute(
    "SELECT booking_id, history, plate_number, picked_up_at, start_date, start_time, end_date, end_time FROM bookings WHERE unit_id = ? AND booking_status = 'Confirmed' AND booking_id <> ? FOR UPDATE",
    [unitId, id]
  );
  const [vehicles] = await conn.execute("SELECT plate FROM vehicles WHERE unit_id = ? AND ownership <> 'Rekanan'", [unitId]);
  const now = jakartaNow();
  const others = rows.filter((row) => !isPartner(row)).map((row) => ({ ...toSlot(row, now), id: row.booking_id }));
  const target = { start, end, plate };
  if (fitsFleet(target, others, vehicles.map((v) => v.plate))) return;
  const clashes = others.filter((o) => o.start < end && start < o.end).map((o) => o.id);
  throw new HttpError(409, `Semua kendaraan model ini terpakai (${clashes.join(", ")}).`);
}

export async function findVehicle(conn, key) {
  const k = String(key).replace(/\s+/g, "").toUpperCase();
  const [[v]] = await conn.execute("SELECT * FROM vehicles WHERE REPLACE(plate, ' ', '') = ? OR chassis = ?", [k, k]);
  if (!v) throw new HttpError(400, "Plat atau no. rangka belum terdaftar. Daftarkan dulu di data kendaraan.");
  return v;
}
