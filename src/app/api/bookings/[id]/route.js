import { handle, HttpError, readJson, requireAdmin, text } from "@/lib/server/http";
import { transaction } from "@/lib/server/db";
import { getStatusLabel } from "@/lib/domain/status";
import { isPartnerBooking } from "@/lib/utils/format";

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

    if (!hasStatus && body.unit_id !== undefined) {
      if (booking.booking_status !== "Pending") throw new HttpError(409, "Unit hanya bisa diganti sebelum booking dikonfirmasi.");
      const [[next]] = await conn.execute("SELECT unit_id, unit_name, price FROM units WHERE unit_id = ? AND active = 1", [text(body.unit_id, 20)]);
      if (!next) throw new HttpError(400, "Unit pengganti tidak aktif atau tidak ditemukan.");
      history.push({ status: booking.booking_status, time, note: `Unit diganti menjadi ${next.unit_name} oleh Admin` });
      await conn.execute("UPDATE bookings SET unit_id = ?, unit_price_snapshot = ?, estimated_price = ?, history = ? WHERE booking_id = ?", [
        next.unit_id,
        next.price,
        next.price * booking.duration + booking.addon_fee,
        JSON.stringify(history),
        id,
      ]);
      return { ok: true };
    }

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

    const allowed = { Confirmed: ["Pending"], Completed: ["Confirmed"], Rejected: ["Pending"], Cancelled: ["Pending", "Confirmed"] };
    if (!allowed[body.status].includes(booking.booking_status)) {
      throw new HttpError(409, `Booking berstatus ${getStatusLabel(booking.booking_status)} tidak bisa diubah menjadi ${getStatusLabel(body.status)}.`);
    }

    const partner = body.status === "Confirmed" && body.partner === true;
    if (body.status === "Confirmed" && !partner) {
      const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
      const [others] = await conn.execute(
        "SELECT booking_id, start_date, end_date, history FROM bookings WHERE unit_id = ? AND booking_status = 'Confirmed' AND booking_id <> ? FOR UPDATE",
        [booking.unit_id, id]
      );
      const conflict = others.find(
        (o) => !isPartnerBooking({ history: JSON.parse(o.history || "[]") }) && o.start_date <= booking.end_date && (o.end_date < today ? today : o.end_date) >= booking.start_date
      );
      if (conflict) throw new HttpError(409, `Unit bentrok dengan ${conflict.booking_id}. Tawarkan unit lain atau pakai unit rekanan.`);
    }

    const note = partner ? "Dikonfirmasi oleh Admin memakai unit rekanan" : `Status diubah menjadi ${getStatusLabel(body.status)} oleh Admin`;
    history.push({ status: body.status, time, note, ...(partner && { partner: true }) });
    const resetRepair = body.status === "Completed";
    await conn.execute("UPDATE bookings SET booking_status = ?, vehicle_repaired = ?, history = ? WHERE booking_id = ?", [
      body.status,
      resetRepair ? 0 : booking.vehicle_repaired,
      JSON.stringify(history),
      id,
    ]);
    return { ok: true };
  });
});