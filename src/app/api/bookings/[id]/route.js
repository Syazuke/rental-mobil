import { handle, HttpError, readJson, requireAdmin } from "@/lib/server/http";
import { transaction } from "@/lib/server/db";
import { getStatusLabel } from "@/lib/status";

const STATUSES = ["Confirmed", "Rejected", "Cancelled", "Completed"];

export const PATCH = handle(async (request, { params }) => {
  await requireAdmin();
  const { id } = await params;
  const body = await readJson(request);
  const hasStatus = body.status !== undefined;
  if (hasStatus && !STATUSES.includes(body.status)) throw new HttpError(400, "Status tidak valid.");

  return transaction(async (conn) => {
    const [[found]] = await conn.execute("SELECT unit_id FROM bookings WHERE booking_id = ?", [id]);
    if (!found) throw new HttpError(404, "Booking tidak ditemukan.");
    await conn.execute("SELECT unit_id FROM units WHERE unit_id = ? FOR UPDATE", [found.unit_id]);
    const [[booking]] = await conn.execute("SELECT * FROM bookings WHERE booking_id = ? FOR UPDATE", [id]);

    const history = JSON.parse(booking.history || "[]");
    const time = new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" });

    if (!hasStatus) {
      if (booking.booking_status !== "Completed") {
        throw new HttpError(400, "Tandai sewa selesai (Dikembalikan) terlebih dahulu.");
      }
      const repaired = Boolean(body.vehicle_repaired);
      history.push({
        status: booking.booking_status,
        time,
        note: repaired ? "Kendaraan ditandai sudah diperbaiki oleh Admin" : "Tanda perbaikan kendaraan dibatalkan oleh Admin",
      });
      await conn.execute("UPDATE bookings SET vehicle_repaired = ?, history = ? WHERE booking_id = ?", [repaired ? 1 : 0, JSON.stringify(history), id]);
      return { ok: true };
    }

    if (body.status === "Confirmed") {
      const [[conflict]] = await conn.execute(
        "SELECT booking_id FROM bookings WHERE unit_id = ? AND booking_status = 'Confirmed' AND booking_id <> ? AND start_date <= ? AND end_date >= ? LIMIT 1 FOR UPDATE",
        [booking.unit_id, id, booking.end_date, booking.start_date]
      );
      if (conflict) throw new HttpError(409, `Gagal! Benturan jadwal dengan ${conflict.booking_id} (BR-06).`);
    }

    history.push({ status: body.status, time, note: `Status diubah menjadi ${getStatusLabel(body.status)} oleh Admin` });
    const resetRepair = body.status === "Completed" && booking.booking_status !== "Completed";
    await conn.execute("UPDATE bookings SET booking_status = ?, vehicle_repaired = ?, history = ? WHERE booking_id = ?", [
      body.status,
      resetRepair ? 0 : booking.vehicle_repaired,
      JSON.stringify(history),
      id,
    ]);
    await conn.execute("UPDATE units SET availability_status = ? WHERE unit_id = ?", [
      body.status === "Confirmed" ? "rented" : "available",
      booking.unit_id,
    ]);
    return { ok: true };
  });
});