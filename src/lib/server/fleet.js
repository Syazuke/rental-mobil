import { HttpError } from "@/lib/server/http";

export const jakartaNow = () => new Date().toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" }).slice(0, 16);

// Booking lain yang waktunya bertumpuk. Mobil yang belum kembali dianggap masih keluar.
export async function overlapping(conn, id, column, value, start, end) {
  const [rows] = await conn.execute(
    `SELECT booking_id, history FROM bookings WHERE ${column} = ? AND booking_status = 'Confirmed' AND booking_id <> ? AND CONCAT(start_date, ' ', start_time) < ? AND IF(picked_up_at IS NOT NULL, GREATEST(CONCAT(end_date, ' ', end_time), ?), CONCAT(end_date, ' ', end_time)) > ? FOR UPDATE`,
    [value, id, end, jakartaNow(), start]
  );
  return rows;
}

export async function findVehicle(conn, key) {
  const k = String(key).replace(/\s+/g, "").toUpperCase();
  const [[v]] = await conn.execute("SELECT * FROM vehicles WHERE REPLACE(plate, ' ', '') = ? OR chassis = ?", [k, k]);
  if (!v) throw new HttpError(400, "Plat atau no. rangka belum terdaftar. Minta owner mendaftarkannya.");
  return v;
}
