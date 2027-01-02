import { hasFullAccess } from "@/lib/domain/roles";
import { handle, HttpError, readJson, requireAdmin, audit, requireFullAccess, text } from "@/lib/server/http";
import { transaction } from "@/lib/server/db";
import { getStatusLabel } from "@/lib/domain/status";
import { computeBookingPrice, normalizeDurationUnit, unitPriceFor } from "@/lib/domain/pricing";
import { parseBusinessData } from "@/lib/domain/business";
import { isPartner, paidOf } from "@/lib/server/schedule";
import { assertCapacity, overlapping } from "@/lib/server/fleet";
import { assertBookingOpen } from "@/lib/server/period";
import { assertHonorUnpaid } from "@/lib/server/honor";
import { billing } from "@/lib/domain/finance";
import { assertNotBlacklisted } from "@/lib/server/customers";
import { clearBorrow, setBorrow } from "@/lib/server/rekan";
import { PARTNER_CUT } from "@/lib/domain/rekan";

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

    if (body.correction !== undefined) {
      requireFullAccess(admin, "mengoreksi status booking");
      const reason = text(body.reason);
      if (!reason) throw new HttpError(400, "Alasan koreksi wajib diisi.");
      let note;
      if (body.correction === "reopen") {
        if (booking.booking_status !== "Completed") throw new HttpError(409, "Hanya sewa yang sudah dikembalikan yang bisa dibuka lagi.");
        await assertBookingOpen(conn, booking);
        await assertHonorUnpaid(conn, id);
        const start = `${booking.start_date} ${booking.start_time}`, end = `${booking.end_date} ${booking.end_time}`;
        if (!isPartner(booking)) await assertCapacity(conn, id, booking.unit_id, start, end, booking.plate_number);
        if (booking.plate_number && (await overlapping(conn, id, "plate_number", booking.plate_number, start, end)).length) throw new HttpError(409, "Kendaraan ini sudah dipakai booking lain.");
        await conn.execute("UPDATE bookings SET booking_status = 'Confirmed', returned_at = NULL, vehicle_repaired = 0 WHERE booking_id = ?", [id]);
        note = "Koreksi: batal ditandai dikembalikan";
      } else if (body.correction === "unstart") {
        if (booking.booking_status !== "Confirmed" || !booking.picked_up_at) throw new HttpError(409, "Sewa ini tidak sedang berjalan.");
        await conn.execute("UPDATE bookings SET picked_up_at = NULL WHERE booking_id = ?", [id]);
        note = "Koreksi: batal mulai sewa";
      } else if (body.correction === "restore") {
        if (!["Cancelled", "Rejected"].includes(booking.booking_status)) throw new HttpError(409, "Booking ini tidak dibatalkan.");
        const [settled] = await conn.execute("SELECT id FROM finance_transactions WHERE booking_id = ? AND cancel_reason IS NULL AND category IN ('Pengembalian DP', 'Pengembalian Lebih Bayar', 'Uang Muka Hangus')", [id]);
        if (settled.length) throw new HttpError(409, "Batalkan dulu transaksi pengembalian atau hangus pada booking ini.");
        await conn.execute("UPDATE bookings SET booking_status = 'Pending', picked_up_at = NULL WHERE booking_id = ?", [id]);
        note = "Koreksi: pembatalan dibatalkan";
      } else throw new HttpError(400, "Koreksi tidak dikenal.");
      history.push({ status: body.correction === "restore" ? "Pending" : "Confirmed", time, note: `${note} oleh ${admin.username}. Alasan: ${reason}` });
      await conn.execute("UPDATE bookings SET history = ? WHERE booking_id = ?", [JSON.stringify(history), id]);
      return { ok: true };
    }

    if (!hasStatus && body.unit_id !== undefined) {
      const [[money]] = await conn.execute("SELECT COUNT(*) AS n FROM finance_transactions WHERE booking_id = ? AND cancel_reason IS NULL", [id]);
      if (money.n) throw new HttpError(409, "Harga sudah terkunci karena ada pembayaran.");
      if (booking.booking_status !== "Pending") throw new HttpError(409, "Unit hanya bisa diganti sebelum booking dikonfirmasi.");
      const [[next]] = await conn.execute("SELECT unit_id, unit_name, price, hourly_price, monthly_price, yearly_price, service_type FROM units WHERE unit_id = ? AND active = 1", [text(body.unit_id, 20)]);
      if (!next) throw new HttpError(400, "Unit pengganti tidak aktif atau tidak ditemukan.");
      const durationUnit = normalizeDurationUnit(booking.duration_unit);
      const durationValue = Number(booking.duration_value) || Number(booking.duration) || 1;
      const nextRate = unitPriceFor(next, durationUnit);
      if (nextRate !== Number(booking.unit_price_snapshot) && (await paidOf(conn, id)) > 0) requireFullAccess(admin, "mengganti unit berbeda harga setelah ada pembayaran");
      const [[settings]] = await conn.execute("SELECT data FROM business_settings WHERE setting_id = 1");
      const pricing = computeBookingPrice({
        unit: next,
        tariffs: parseBusinessData(settings?.data),
        durationUnit,
        durationValue,
        durationDays: Number(booking.duration) || undefined,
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

    if (body.status === "Cancelled" && booking.picked_up_at) requireFullAccess(admin, "membatalkan sewa yang sudah berjalan");
    if (body.status === "Completed" && !booking.picked_up_at && booking.partner_direction !== "pinjamkan") requireFullAccess(admin, "menutup sewa yang belum pernah dimulai");
    if (body.status === "Completed" && !hasFullAccess(admin.role)) {
      const [rows] = await conn.execute("SELECT * FROM finance_transactions WHERE booking_id = ? AND cancel_reason IS NULL", [id]);
      const [extras] = await conn.execute("SELECT * FROM finance_booking_extras WHERE booking_id = ?", [id]);
      const { due } = billing(booking, rows, extras);
      if (due > 0) throw new HttpError(409, `Sisa tagihan Rp${due.toLocaleString("id-ID")} belum dibayar. Catat pembayarannya dulu, atau minta Owner menutup sewa ini.`);
    }

    if (body.status === "Confirmed") await assertNotBlacklisted(conn, booking.nik);

    const partner =
      body.status === "Confirmed" &&
      (body.partner === true || body.unit_source === "partner");
    const partnerName = text(body.partner_name, 100) || booking.partner_name;
    if (partner && !partnerName) throw new HttpError(400, "Isi nama rekan.");
    if (body.status === "Confirmed" && !partner) {
      // Booking rekanan tidak memakai armada sendiri.
      await assertCapacity(conn, id, booking.unit_id, `${booking.start_date} ${booking.start_time}`, `${booking.end_date} ${booking.end_time}`, booking.plate_number);
    }
    if (body.status === "Confirmed") {
      const start = `${booking.start_date} ${booking.start_time}`, end = `${booking.end_date} ${booking.end_time}`;
      for (const [column, label] of [["plate_number", "Kendaraan"], ["driver_name", "Sopir"]]) {
        if (booking[column] && (await overlapping(conn, id, column, booking[column], start, end)).length) throw new HttpError(409, `${label} yang dipilih sudah terpakai di waktu tersebut. Ganti dulu sebelum konfirmasi.`);
      }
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
    if (partner) await setBorrow(conn, id, partnerName, PARTNER_CUT);
    else if (body.status === "Confirmed") await clearBorrow(conn, id);
    if (resetRepair) await conn.execute("UPDATE bookings SET returned_at = ? WHERE booking_id = ?", [new Date(), id]);
    return { ok: true };
  });
});