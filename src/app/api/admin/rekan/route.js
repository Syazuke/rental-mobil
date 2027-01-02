import { hasFullAccess } from "@/lib/domain/roles";
import { handle, HttpError, readJson, requireAdmin, audit, text } from "@/lib/server/http";
import { query, transaction } from "@/lib/server/db";
import { findVehicle, overlapping, assertCapacity, jakartaNow } from "@/lib/server/fleet";
import { setBorrow } from "@/lib/server/rekan";
import { isPartner } from "@/lib/server/schedule";
import { BORROW, LEND, PARTNER_CUT, partnerShare } from "@/lib/domain/rekan";
import { billedDays, isValidDateStr } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

function cutOf(value) {
  const cut = value === undefined || value === "" ? PARTNER_CUT : Number(value);
  if (!Number.isInteger(cut) || cut < 0 || cut > 10000000) throw new HttpError(400, "Potongan tidak valid.");
  return cut;
}

export const GET = handle(async (request) => {
  const admin = await requireAdmin();
  const month = new URL(request.url).searchParams.get("month") || "";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new HttpError(400, "Bulan tidak valid.");

  const rows = await query(
    `SELECT b.booking_id, b.customer_name, b.phone_number, b.nik, b.address, b.history, b.booking_status,
      b.start_date, b.start_time, b.end_date, b.end_time, b.duration, b.unit_price_snapshot, b.estimated_price,
      b.plate_number, b.partner_name, b.partner_direction, b.partner_cut, u.unit_name,
      COALESCE(x.partner_cost, 0) AS partner_cost,
      COALESCE((SELECT SUM(f.amount) FROM finance_transactions f WHERE f.booking_id = b.booking_id AND f.cancel_reason IS NULL AND f.category = 'Sewa unit rekanan'), 0) AS paid_partner,
      COALESCE((SELECT SUM(IF(f.category IN ('DP', 'Pelunasan', 'DP Sebelum Sistem'), f.amount, -CAST(f.amount AS SIGNED))) FROM finance_transactions f WHERE f.booking_id = b.booking_id AND f.cancel_reason IS NULL AND f.category IN ('DP', 'Pelunasan', 'DP Sebelum Sistem', 'Pengembalian DP', 'Pengembalian Lebih Bayar')), 0) AS received
    FROM bookings b
    LEFT JOIN units u ON u.unit_id = b.unit_id
    LEFT JOIN finance_booking_extras x ON x.booking_id = b.booking_id
    WHERE b.booking_status IN ('Confirmed', 'Completed') AND DATE_FORMAT(b.start_date, '%Y-%m') = ?
    ORDER BY b.start_date, b.start_time`,
    [month]
  );

  const owner = hasFullAccess(admin.role);
  const shape = (b) => ({
    booking_id: b.booking_id,
    partner_name: b.partner_name,
    unit_name: b.unit_name,
    plate_number: b.plate_number,
    customer_name: b.customer_name,
    start: `${b.start_date} ${b.start_time}`,
    end: `${b.end_date} ${b.end_time}`,
    days: Number(b.duration),
    daily: Number(b.unit_price_snapshot),
    cut: Number(b.partner_cut),
    status: b.booking_status,
    ...(owner ? { phone_number: b.phone_number, nik: b.nik, address: b.address } : {}),
  });

  return {
    borrowed: rows
      .filter((b) => b.partner_direction === BORROW || (b.partner_direction !== LEND && isPartner(b)))
      .map((b) => ({ ...shape(b), amount: Number(b.partner_cost), paid: Number(b.paid_partner) })),
    lent: rows
      .filter((b) => b.partner_direction === LEND)
      .map((b) => ({ ...shape(b), amount: Number(b.estimated_price), paid: Number(b.received) })),
  };
});

export const POST = handle(async (request) => {
  const admin = await requireAdmin();
  const body = await readJson(request);
  const partnerName = text(body.partner_name, 100);
  if (partnerName.length < 2) throw new HttpError(400, "Nama rekan wajib diisi.");
  const cut = cutOf(body.partner_cut);

  if (body.action === "name") {
    return transaction(async (conn) => {
      const id = text(body.booking_id, 30);
      const [[b]] = await conn.execute("SELECT * FROM bookings WHERE booking_id = ? FOR UPDATE", [id]);
      if (!b || !isPartner(b) || b.partner_direction === LEND) throw new HttpError(404, "Pesanan rekanan tidak ditemukan.");
      await audit(conn, admin, "nama_rekan", id, { partner_name: b.partner_name, partner_cut: b.partner_cut }, { partner_name: partnerName, partner_cut: cut });
      await setBorrow(conn, id, partnerName, cut);
      return { ok: true };
    });
  }

  const start = text(body.start_date, 10);
  const end = text(body.end_date, 10);
  const startTime = text(body.start_time, 5);
  const endTime = text(body.end_time, 5);
  if (!isValidDateStr(start) || !isValidDateStr(end) || !TIME.test(startTime) || !TIME.test(endTime) || `${end} ${endTime}` <= `${start} ${startTime}`) {
    throw new HttpError(400, "Waktu pinjam tidak valid.");
  }
  const days = billedDays(start, startTime, end, endTime);
  if (days > 365) throw new HttpError(400, "Durasi maksimal 365 hari.");

  return transaction(async (conn) => {
    const vehicle = await findVehicle(conn, text(body.plate_number, 15));
    if (vehicle.ownership === "Rekanan") throw new HttpError(409, "Mobil milik rekanan tidak bisa dipinjamkan.");
    const [[unit]] = await conn.execute("SELECT unit_id, price FROM units WHERE unit_id = ? FOR UPDATE", [vehicle.unit_id]);
    if (!unit?.price) throw new HttpError(409, "Harga harian unit belum diisi.");
    const from = `${start} ${startTime}`, until = `${end} ${endTime}`;
    if ((await overlapping(conn, "", "plate_number", vehicle.plate, from, until)).length) throw new HttpError(409, "Kendaraan ini terpakai di waktu tersebut.");
    await assertCapacity(conn, "", unit.unit_id, from, until, vehicle.plate);

    const history = [{
      status: "Confirmed",
      time: new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }),
      note: `Dipinjamkan ke ${partnerName} oleh ${admin.username}`,
      unit_source: "own",
    }];
    const booking = {
      customer_name: partnerName,
      phone_number: text(body.phone_number, 20),
      source: "Rekanan",
      source_detail: partnerName,
      address: "",
      unit_id: unit.unit_id,
      plate_number: vehicle.plate,
      start_date: start,
      end_date: end,
      start_time: startTime,
      end_time: endTime,
      duration: days,
      duration_unit: "day",
      duration_value: days,
      pickup_location: "",
      return_location: "",
      service_package: "",
      service_addon: "none",
      unit_price_snapshot: unit.price,
      estimated_price: partnerShare(unit.price, days, cut),
      booking_status: "Confirmed",
      partner_name: partnerName,
      partner_direction: LEND,
      partner_cut: cut,
      picked_up_at: from.replace(" ", "T") <= jakartaNow().replace(" ", "T") ? new Date() : null,
      notes: "Mobil dipinjamkan ke rekan",
      history: JSON.stringify(history),
    };
    const keys = Object.keys(booking);
    const [result] = await conn.execute(
      `INSERT INTO bookings (${keys.join(", ")}) VALUES (${keys.map(() => "?").join(", ")})`,
      keys.map((k) => booking[k])
    );
    const id = `BK-${start.slice(0, 4)}-${String(result.insertId).padStart(3, "0")}`;
    await conn.execute("UPDATE bookings SET booking_id = ? WHERE id = ?", [id, result.insertId]);
    await audit(conn, admin, "pinjamkan_mobil", id, null, { partner_name: partnerName, plate: vehicle.plate, jumlah: booking.estimated_price });
    return { booking_id: id };
  });
});