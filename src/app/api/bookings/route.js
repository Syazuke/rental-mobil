import { handle, HttpError, readJson, text, requireAdmin } from "@/lib/server/http";
import { transaction } from "@/lib/server/db";
import { createHash } from "node:crypto";
import {
  computeBookingPrice,
  MIN_RENTAL_HOURS,
  normalizeDurationUnit,
  unitPriceFor,
} from "@/lib/domain/pricing";
import { parseBusinessData } from "@/lib/domain/business";
import {
  addMonthsISO,
  addYearsISO,
  billedDays,
  calcHours,
  calendarMonthsBetween,
  calendarYearsBetween,
  formatDateTimeDisplay,
  isValidDateStr,
  isValidDateTimeStr,
} from "@/lib/utils/format";
import { assertNotBlacklisted } from "@/lib/server/customers";
import { confirmWalkIn } from "@/lib/server/walkIn";

const PHONE_PATTERN = /^(\+62|62|0)8[1-9][0-9]{6,11}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export const POST = handle(async (request) => {
  const body = await readJson(request);
  const name = text(body.customer_name, 100);
  const phone = text(body.phone_number, 20);
  const durationUnit = normalizeDurationUnit(body.duration_unit);
  const isHourly = durationUnit === "hour";
  const time = (v) => (TIME_PATTERN.test(v) ? v : "08:00");

  if (name.length < 2)
    throw new HttpError(400, "Nama lengkap minimal 2 karakter.");
  if (!PHONE_PATTERN.test(phone))
    throw new HttpError(400, "Format nomor WhatsApp tidak valid.");

  let start = "";
  let end = "";
  let startDatetime = "";
  let endDatetime = "";
  let duration = 0;
  let durationValue = 0;
  let startTime = "";
  let endTime = "";
  let elapsedHours = 0;

  if (isHourly) {
    startDatetime = text(body.start_datetime, 16);
    endDatetime = text(body.end_datetime, 16);
    if (!isValidDateTimeStr(startDatetime) || !isValidDateTimeStr(endDatetime))
      throw new HttpError(400, "Waktu sewa tidak valid (BR-03).");
    elapsedHours = calcHours(startDatetime, endDatetime);
    if (elapsedHours < 1)
      throw new HttpError(400, "Waktu selesai harus lebih akhir dari waktu mulai (BR-03).");
    if (elapsedHours < MIN_RENTAL_HOURS)
      throw new HttpError(400, `Durasi sewa minimal ${MIN_RENTAL_HOURS} jam.`);
    if (elapsedHours > 720)
      throw new HttpError(400, "Durasi sewa per jam maksimal 720 jam (30 hari).");
    start = startDatetime.slice(0, 10);
    end = endDatetime.slice(0, 10);
    startTime = startDatetime.slice(11, 16);
    endTime = endDatetime.slice(11, 16);
    duration = billedDays(start, startTime, end, endTime);
    durationValue = elapsedHours;
  } else {
    start = text(body.start_date, 10);
    end = text(body.end_date, 10);
    if (!isValidDateStr(start) || !isValidDateStr(end) || end < start)
      throw new HttpError(400, "Tanggal sewa tidak valid (BR-03).");
    startTime = time(body.start_time);
    endTime = time(body.end_time);
    if (start === end && endTime <= startTime)
      throw new HttpError(400, "Jam kembali harus setelah jam mulai.");
    elapsedHours = calcHours(`${start}T${startTime}`, `${end}T${endTime}`);
    if (elapsedHours < 1)
      throw new HttpError(400, "Waktu selesai harus lebih akhir dari waktu mulai (BR-03).");
    if (elapsedHours < MIN_RENTAL_HOURS)
      throw new HttpError(400, `Durasi sewa minimal ${MIN_RENTAL_HOURS} jam.`);
    duration = billedDays(start, startTime, end, endTime);

    if (durationUnit === "day") {
      durationValue = duration;
      if (duration > 365) throw new HttpError(400, "Durasi sewa maksimal 365 hari.");
    } else if (durationUnit === "month") {
      durationValue = calendarMonthsBetween(start, end);
      if (durationValue < 1) throw new HttpError(400, "Durasi sewa per bulan minimal 1 bulan.");
      if (durationValue > 120) throw new HttpError(400, "Durasi sewa per bulan maksimal 120 bulan.");
      if (addMonthsISO(start, durationValue) !== end)
        throw new HttpError(400, "Tanggal selesai sewa per bulan harus kelipatan bulan penuh dari tanggal mulai.");
    } else {
      durationValue = calendarYearsBetween(start, end);
      if (durationValue < 1) throw new HttpError(400, "Durasi sewa per tahun minimal 1 tahun.");
      if (durationValue > 10) throw new HttpError(400, "Durasi sewa per tahun maksimal 10 tahun.");
      if (addYearsISO(start, durationValue) !== end)
        throw new HttpError(400, "Tanggal selesai sewa per tahun harus kelipatan tahun penuh dari tanggal mulai.");
    }
  }

  const addon = ["delivery", "driver"].includes(body.service_addon)
    ? body.service_addon
    : "none";
  const rawNotes = text(body.notes, 1000);
  const hourlyNote = isHourly
    ? `[Sewa per jam: ${formatDateTimeDisplay(startDatetime)} s/d ${formatDateTimeDisplay(endDatetime)} (${durationValue} jam)]`
    : "";
  const finalNotes = hourlyNote
    ? (rawNotes ? `${hourlyNote} ${rawNotes}` : hourlyNote).slice(0, 1000)
    : rawNotes;

  const staff = await requireAdmin().catch((err) => {
    if (err instanceof HttpError) return null;
    throw err;
  });
  // Asal pelanggan hanya dikirim form walk-in admin. Formulir publik tetap "Website" walau browser sedang login admin.
  const walkIn = Boolean(staff) && body.source !== undefined;
  if (staff && body.manual_price !== undefined && !(Number.isInteger(body.manual_price) && body.manual_price > 0 && body.manual_price <= 1000000000)) throw new HttpError(400, "Harga kesepakatan tidak valid.");
  if (!staff && start < new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" })) throw new HttpError(400, "Tanggal sewa sudah lewat.");

  // Walk-in (staf) boleh melengkapi alamat saat serah terima.
  if (!staff && !text(body.address, 255)) throw new HttpError(400, "Alamat tinggal wajib diisi.");

  // Pesanan di tempat langsung dikonfirmasi, jadi NIK wajib ada untuk dicek blacklist.
  const confirm = walkIn && body.confirm ? body.confirm : null;
  const nik = walkIn ? text(body.nik, 20) : "";
  if (confirm && !/^\d{16}$/.test(nik)) throw new HttpError(400, "NIK harus 16 digit.");

  return transaction(async (conn) => {
    await assertNotBlacklisted(conn, nik);
    const unitKey = text(body.unit_id, 20);
    await conn.execute("SELECT unit_id FROM units WHERE unit_id = ? FOR UPDATE", [unitKey]);
    if (!(staff && body.allow_duplicate === true)) {
      const [same] = await conn.execute(
        "SELECT booking_id FROM bookings WHERE unit_id = ? AND phone_number = ? AND start_date = ? AND start_time = ? AND end_date = ? AND end_time = ? AND booking_status IN ('Pending', 'Confirmed') FOR UPDATE",
        [unitKey, phone, start, startTime, end, endTime],
      );
      if (same.length) throw new HttpError(409, staff ? `Pesanan yang sama sudah ada: ${same[0].booking_id}.` : "Pesanan yang sama sudah kami terima. Hubungi kami bila ingin mengubahnya.");
    }
    if (!staff) {
      // Batas per IP; ikut di-rollback bila booking gagal, jadi hanya booking tersimpan yang dihitung.
      const ip = request.headers.get("x-forwarded-for")?.split(",").pop().trim() || "local";
      const key = createHash("sha256").update(`booking|${ip}`).digest("hex");
      await conn.execute("INSERT INTO login_attempts (attempt_key, attempts, window_start) VALUES (?, 1, NOW()) ON DUPLICATE KEY UPDATE attempts = IF(window_start < DATE_SUB(NOW(), INTERVAL 10 MINUTE), 1, attempts + 1), window_start = IF(attempts = 1, NOW(), window_start)", [key]);
      const [[byIp]] = await conn.execute("SELECT attempts FROM login_attempts WHERE attempt_key = ?", [key]);
      const [[n]] = await conn.execute("SELECT COUNT(*) AS total, COALESCE(SUM(phone_number = ?), 0) AS mine FROM bookings WHERE booking_status = 'Pending' AND created_at > NOW() - INTERVAL 10 MINUTE", [phone]);
      // total: pengaman terakhir bila penyerang memakai banyak IP.
      if (byIp?.attempts > 5 || n.mine >= 3 || n.total >= 200) throw new HttpError(429, "Terlalu banyak booking. Coba lagi nanti atau hubungi kami.");
    }
    const [[unit]] = await conn.execute(
      "SELECT unit_id, unit_name, price, hourly_price, monthly_price, yearly_price, service_type FROM units WHERE unit_id = ? AND active = 1",
      [text(body.unit_id, 20)],
    );
    if (!unit)
      throw new HttpError(
        400,
        "Unit tidak aktif atau tidak ditemukan (BR-07).",
      );

    const [[settings]] = await conn.execute(
      "SELECT data FROM business_settings WHERE setting_id = 1",
    );
    const tariffs = parseBusinessData(settings?.data);
    const pricing = computeBookingPrice({
      unit,
      tariffs,
      durationUnit,
      durationValue,
      durationDays: duration,
      addon,
    });

    const now = new Date().toLocaleString("id-ID", {
      timeZone: "Asia/Jakarta",
    });
    const booking = {
      customer_name: name,
      source: walkIn ? text(body.source, 20) || "Datang langsung" : "Website",
      source_detail: walkIn ? text(body.source_detail, 100) : "",
      phone_number: phone,
      address: text(body.address, 255),
      ...(walkIn ? { nik, address_ktp: text(body.address_ktp, 255) } : {}),
      unit_id: unit.unit_id,
      start_date: start,
      end_date: end,
      duration,
      duration_unit: durationUnit,
      duration_value: durationValue,
      start_time: startTime,
      end_time: endTime,
      pickup_location: text(body.pickup_location),
      return_location: text(body.return_location),
      service_package: text(body.service_package, 50),
      service_addon: addon,
      addon_fee: pricing.addonFee,
      rental_fee: pricing.rentalFee,
      delivery_fee: pricing.deliveryFee,
      driver_fee: pricing.driverFee,
      deposit_fee: pricing.depositFee,
      unit_price_snapshot: unitPriceFor(unit, durationUnit),
      // Staf mengisi harga untuk paket atau unit tanpa tarif.
      estimated_price: staff && body.manual_price ? body.manual_price : pricing.total ?? 0,
      booking_status: "Pending",
      notes: finalNotes,
      history: [
        { status: "Pending", time: now, note: "Booking dikirim pelanggan" },
      ],
    };

    if (walkIn && booking.source !== "Website" && !booking.source_detail) throw new HttpError(400, "Isi asal pelanggan: dari siapa atau dari mana.");

    const keys = Object.keys(booking);
    const [result] = await conn.execute(
      `INSERT INTO bookings (${keys.join(", ")}) VALUES (${keys.map(() => "?").join(", ")})`,
      keys.map((k) =>
        k === "history" ? JSON.stringify(booking[k]) : booking[k],
      ),
    );
    const bookingId = `BK-${start.slice(0, 4)}-${String(result.insertId).padStart(3, "0")}`;
    await conn.execute("UPDATE bookings SET booking_id = ? WHERE id = ?", [
      bookingId,
      result.insertId,
    ]);
    if (confirm) await confirmWalkIn(conn, staff, bookingId, booking, confirm);
    return {
      booking: {
        booking_id: bookingId,
        ...booking,
        unit_name: unit.unit_name,
        pricing_complete: pricing.complete,
        source: undefined,
        source_detail: undefined,
        nik: undefined,
        address_ktp: undefined,
        duration_unit: durationUnit,
        duration_value: durationValue,
        ...(isHourly ? { start_datetime: startDatetime, end_datetime: endDatetime } : {}),
      },
    };
  });
});
