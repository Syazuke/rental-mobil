import { handle, HttpError, readJson, requireAdmin, audit, ownerOnly, text } from "@/lib/server/http";
import { transaction } from "@/lib/server/db";
import { getStatusLabel } from "@/lib/domain/status";
import { computeBookingPrice } from "@/lib/domain/pricing";
import { parseBusinessData } from "@/lib/domain/business";
import { isPartner, paidOf } from "@/lib/server/schedule";
import { overlapping } from "@/lib/server/fleet";

const STATUSES = ["Confirmed", "Rejected", "Cancelled", "Completed"];

export const PATCH = handle(async (request, { params }) => {
  const admin = await requireAdmin();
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
    await audit(conn, admin, "booking", id, { status: booking.booking_status, unit_id: booking.unit_id, price: booking.estimated_price, repaired: booking.vehicle_repaired }, body);

    if (!hasStatus && body.unit_id !== undefined) {
      const [[money]] = await conn.execute("SELECT COUNT(*) AS n FROM finance_transactions WHERE booking_id = ? AND cancel_reason IS NULL", [id]);
      if (money.n) throw new HttpError(409, "Harga sudah terkunci karena ada pembayaran.");
      if (booking.booking_status !== "Pending") throw new HttpError(409, "Unit hanya bisa diganti sebelum booking dikonfirmasi.");
      const [[next]] = await conn.execute("SELECT unit_id, unit_name, price, hourly_price, service_type FROM units WHERE unit_id = ? AND active = 1", [text(body.unit_id, 20)]);
      if (!next) throw new HttpError(400, "Unit pengganti tidak aktif atau tidak ditemukan.");
      const durationUnit = booking.duration_unit === "hour" ? "hour" : "day";
      const durationValue = Number(booking.duration_value) || Number(booking.duration) || 1;
      const nextRate =
        durationUnit === "hour"
          ? Number(next.hourly_price) || 0
          : Number(next.price) || 0;
      if (nextRate !== Number(booking.unit_price_snapshot) && (await paidOf(conn, id)) > 0) ownerOnly(admin, "mengganti unit berbeda harga setelah ada pembayaran");
      const [[settings]] = await conn.execute("SELECT data FROM business_settings WHERE setting_id = 1");
      const pricing = computeBookingPrice({
        unit: next,
        tariffs: parseBusinessData(settings?.data),
        durationUnit,
        durationValue,
        addon: booking.service_addon,
      });
      history.push({ status: booking.booking_status, time, note: `Unit diganti menjadi ${next.unit_name} oleh ${admin.username}` });
      await conn.execute(
        "UPDATE bookings SET unit_id = ?, unit_price_snapshot = ?, estimated_price = ?, rental_fee = ?, delivery_fee = ?, driver_fee = ?, deposit_fee = ?, addon_fee = ?, history = ? WHERE booking_id = ?",
        [
          next.unit_id,
          nextRate,
          pricing.total ?? 0,
          pricing.rentalFee,
          pricing.deliveryFee,
          pricing.driverFee,
          pricing.depositFee,
          pricing.addonFee,
          JSON.stringify(history),
          id,
        ],
      );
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
        note: repaired ? `Kendaraan ditandai sudah diperbaiki oleh ${admin.username}` : `Tanda perbaikan kendaraan dibatalkan oleh ${admin.username}`,
      });
      await conn.execute("UPDATE bookings SET vehicle_repaired = ?, history = ? WHERE booking_id = ?", [repaired ? 1 : 0, JSON.stringify(history), id]);
      return { ok: true };
    }

    const allowed = { Confirmed: ["Pending"], Completed: ["Confirmed"], Rejected: ["Pending"], Cancelled: ["Pending", "Confirmed"] };
    if (!allowed[body.status].includes(booking.booking_status)) {
      throw new HttpError(409, `Booking berstatus ${getStatusLabel(booking.booking_status)} tidak bisa diubah menjadi ${getStatusLabel(body.status)}.`);
    }

    if (body.status === "Cancelled" && booking.picked_up_at) ownerOnly(admin, "membatalkan sewa yang sudah berjalan");
    if (body.status === "Completed" && !booking.picked_up_at) ownerOnly(admin, "menutup sewa yang belum pernah dimulai");

    const partner =
      body.status === "Confirmed" &&
      (body.partner === true || body.unit_source === "partner");
    if (body.status === "Confirmed" && !partner) {
      // Booking rekanan tidak memakai armada sendiri.
      const others = (await overlapping(conn, id, "unit_id", booking.unit_id, `${booking.start_date} ${booking.start_time}`, `${booking.end_date} ${booking.end_time}`)).filter((o) => !isPartner(o));
      const [[fleet]] = await conn.execute("SELECT COUNT(*) AS n FROM vehicles WHERE unit_id = ? AND ownership <> 'Rekanan'", [booking.unit_id]);
      if (others.length >= Math.max(1, fleet.n)) throw new HttpError(409, `Semua mobil model ini terpakai (${others.map((o) => o.booking_id).join(", ")}).`);
    }
    const reason = text(body.reason);
    if (["Cancelled", "Rejected"].includes(body.status) && !reason) throw new HttpError(400, "Alasan wajib diisi.");

    const note = partner
      ? `Dikonfirmasi oleh ${admin.username} memakai unit rekanan (sumber: rekanan)`
      : body.status === "Confirmed"
        ? `Dikonfirmasi oleh ${admin.username} memakai unit milik sendiri (sumber: sendiri)`
        : `Status diubah menjadi ${getStatusLabel(body.status)} oleh ${admin.username}`;
    history.push({
      status: body.status,
      time,
      note: reason ? `${note}. Alasan: ${reason}` : note,
      ...(body.status === "Confirmed"
        ? { unit_source: partner ? "partner" : "own", ...(partner ? { partner: true } : {}) }
        : {}),
    });
    const resetRepair = body.status === "Completed";
    await conn.execute("UPDATE bookings SET booking_status = ?, vehicle_repaired = ?, history = ? WHERE booking_id = ?", [
      body.status,
      resetRepair ? 0 : booking.vehicle_repaired,
      JSON.stringify(history),
      id,
    ]);
    if (resetRepair) await conn.execute("UPDATE bookings SET returned_at = ? WHERE booking_id = ?", [new Date(), id]);
    return { ok: true };
  });
});