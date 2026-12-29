import { handle, HttpError, readJson, requireAdmin, text } from "@/lib/server/http";
import { transaction } from "@/lib/server/db";
import { calcDays, hasBookingConflict, isPartnerBooking } from "@/lib/utils/format";

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export const PATCH = handle(async (request, { params }) => {
  await requireAdmin();
  const { id } = await params;
  const body = await readJson(request);

  return transaction(async (conn) => {
    const [[found]] = await conn.execute("SELECT unit_id FROM bookings WHERE booking_id = ?", [id]);
    if (!found) throw new HttpError(404, "Booking tidak ditemukan.");
    await conn.execute("SELECT unit_id FROM units WHERE unit_id = ? FOR UPDATE", [found.unit_id]);
    const [[b]] = await conn.execute("SELECT * FROM bookings WHERE booking_id = ? FOR UPDATE", [id]);
    if (["Rejected", "Cancelled"].includes(b.booking_status)) throw new HttpError(409, "Booking sudah dibatalkan.");

    const next = {
      start_time: text(body.start_time, 5),
      end_time: text(body.end_time, 5),
      end_date: text(body.end_date, 10),
      package_hours: Number(body.package_hours) === 12 ? 12 : 24,
      nik: text(body.nik, 20),
      address: text(body.address, 255),
      plate_number: text(body.plate_number, 15).toUpperCase(),
      driver_name: text(body.driver_name, 100),
      estimated_price: Number(body.estimated_price),
    };
    if (!TIME.test(next.start_time) || !TIME.test(next.end_time)) throw new HttpError(400, "Format jam tidak valid.");
    const validDate = /^\d{4}-\d{2}-\d{2}$/.test(next.end_date) && !Number.isNaN(Date.parse(next.end_date));
    if (!validDate || `${next.end_date} ${next.end_time}` <= `${b.start_date} ${next.start_time}`) {
      throw new HttpError(400, "Waktu kembali harus setelah waktu mulai.");
    }
    if (next.nik && !/^\d{16}$/.test(next.nik)) throw new HttpError(400, "NIK harus 16 digit.");
    if (!Number.isInteger(next.estimated_price) || next.estimated_price < 0) throw new HttpError(400, "Total biaya tidak valid.");

    if (next.end_date > b.end_date && b.booking_status === "Confirmed" && !isPartnerBooking({ history: JSON.parse(b.history || "[]") })) {
      const [rows] = await conn.execute("SELECT * FROM bookings WHERE unit_id = ? AND booking_status = 'Confirmed' FOR UPDATE", [b.unit_id]);
      const others = rows.map((r) => ({ ...r, history: JSON.parse(r.history || "[]") }));
      const clash = hasBookingConflict(others, b.unit_id, b.start_date, next.end_date, id);
      if (clash) throw new HttpError(409, `Perpanjangan bentrok dengan ${clash.booking_id}.`);
    }

    let pickedUp = b.picked_up_at;
    if (body.start === true) {
      if (b.booking_status !== "Confirmed") throw new HttpError(409, "Konfirmasi booking terlebih dahulu.");
      if (!next.nik || !next.address || !next.plate_number) throw new HttpError(400, "Lengkapi NIK, alamat, dan plat nomor.");
      if (b.service_addon === "driver" && !next.driver_name) throw new HttpError(400, "Isi nama sopir.");
      pickedUp = pickedUp || new Date();
    }

    const changed = next.end_date !== b.end_date || next.end_time !== b.end_time || next.estimated_price !== Number(b.estimated_price);
    const history = JSON.parse(b.history || "[]");
    history.push({
      status: b.booking_status,
      time: new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }),
      note: body.start === true ? "Unit diserahkan, sewa berjalan" : next.end_date > b.end_date ? `Sewa diperpanjang sampai ${next.end_date}` : "Data sewa diperbarui",
    });

    const nextDuration = calcDays(b.start_date, next.end_date);
    const data = {
      ...next,
      duration: nextDuration,
      ...(b.duration_unit === "hour" ? {} : { duration_value: nextDuration }),
      picked_up_at: pickedUp,
      invoice_rev: b.invoice_rev + (changed && b.booking_status !== "Pending" ? 1 : 0),
      history: JSON.stringify(history),
    };
    await conn.execute(`UPDATE bookings SET ${Object.keys(data).map((k) => `${k} = ?`).join(", ")} WHERE booking_id = ?`, [...Object.values(data), id]);
    return { ok: true };
  });
});
