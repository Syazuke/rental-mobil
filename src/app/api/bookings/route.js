import { handle, HttpError, readJson, text } from "@/lib/server/http";
import { transaction } from "@/lib/server/db";
import { calcDays } from "@/lib/format";

const PHONE_PATTERN = /^(\+62|62|0)8[1-9][0-9]{6,11}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const isDate = (value) => DATE_PATTERN.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().startsWith(value);

export const POST = handle(async (request) => {
  const body = await readJson(request);
  const name = text(body.customer_name, 100);
  const phone = text(body.phone_number, 20);
  const start = text(body.start_date, 10);
  const end = text(body.end_date, 10);
  if (name.length < 2) throw new HttpError(400, "Nama lengkap minimal 2 karakter.");
  if (!PHONE_PATTERN.test(phone)) throw new HttpError(400, "Format nomor WhatsApp tidak valid.");
  if (!isDate(start) || !isDate(end) || end < start) throw new HttpError(400, "Tanggal sewa tidak valid (BR-03).");

  const time = (v) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : "08:00");
  const startTime = time(body.start_time);
  const endTime = time(body.end_time);
  if (start === end && endTime <= startTime) throw new HttpError(400, "Jam kembali harus setelah jam mulai.");

  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  if (start < today) throw new HttpError(400, "Tanggal mulai sewa sudah lewat.");

  const addon = ["delivery", "driver"].includes(body.service_addon) ? body.service_addon : "none";
  const duration = calcDays(start, end);
  if (duration > 365) throw new HttpError(400, "Durasi sewa terlalu panjang.");

  return transaction(async (conn) => {
    const [[unit]] = await conn.execute("SELECT unit_id, price, service_type FROM units WHERE unit_id = ? AND active = 1", [text(body.unit_id, 20)]);
    if (!unit) throw new HttpError(400, "Unit tidak aktif atau tidak ditemukan (BR-07).");

    const addonFee = addon === "delivery" ? 75000 : addon === "driver" && unit.service_type !== "Dengan Supir" ? 150000 * duration : 0;
    const now = new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" });
    const booking = {
      customer_name: name,
      phone_number: phone,
      unit_id: unit.unit_id,
      start_date: start,
      end_date: end,
      duration,
      start_time: startTime,
      end_time: endTime,
      pickup_location: text(body.pickup_location),
      return_location: text(body.return_location),
      service_package: text(body.service_package, 50),
      service_addon: addon,
      addon_fee: addonFee,
      unit_price_snapshot: unit.price,
      estimated_price: unit.price * duration + addonFee,
      booking_status: "Pending",
      notes: text(body.notes, 1000),
      history: [{ status: "Pending", time: now, note: "Booking dikirim pelanggan" }],
    };

    const keys = Object.keys(booking);
    const [result] = await conn.execute(
      `INSERT INTO bookings (${keys.join(", ")}) VALUES (${keys.map(() => "?").join(", ")})`,
      keys.map((k) => (k === "history" ? JSON.stringify(booking[k]) : booking[k]))
    );
    const bookingId = `BK-${start.slice(0, 4)}-${String(result.insertId).padStart(3, "0")}`;
    await conn.execute("UPDATE bookings SET booking_id = ? WHERE id = ?", [bookingId, result.insertId]);
    return { booking: { booking_id: bookingId, ...booking } };
  });
});