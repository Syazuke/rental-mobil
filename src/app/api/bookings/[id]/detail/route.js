import { handle, HttpError, readJson, requireAdmin, audit, requireFullAccess, text } from "@/lib/server/http";
import { query, transaction } from "@/lib/server/db";
import {
  addMonthsISO,
  addYearsISO,
  billedDays,
  calcHours,
  calendarMonthsBetween,
  calendarYearsBetween,
  isPartnerBooking,
  isValidDateStr,
} from "@/lib/utils/format";

import { rentalDays, rentalHours } from "@/lib/domain/guards";
import { handoverChecks } from "@/lib/domain/handover";
import { assertCapacity, findVehicle, overlapping } from "@/lib/server/fleet";
import { assertBookingOpen } from "@/lib/server/period";
import { assertHonorUnpaid } from "@/lib/server/honor";
import { MIN_RENTAL_HOURS, normalizeDurationUnit } from "@/lib/domain/pricing";
import { renterHistory } from "@/lib/server/renterHistory";
import { assertNotBlacklisted } from "@/lib/server/customers";
import { nowWib, paidOf } from "@/lib/server/schedule";
import { syncPartner } from "@/lib/server/rekan";

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

// NIK dan kedua alamat hanya dikirim saat detail booking dibuka.
export const GET = handle(async (request, { params }) => {
  await requireAdmin();
  const { id } = await params;
  const [row] = await query("SELECT booking_id, phone_number, nik, address, address_ktp FROM bookings WHERE booking_id = ?", [id]);
  if (!row) throw new HttpError(404, "Booking tidak ditemukan.");
  return { nik: row.nik || "", address: row.address || "", address_ktp: row.address_ktp || "", renter_history: await renterHistory(row) };
});

export const PATCH = handle(async (request, { params }) => {
  const admin = await requireAdmin();
  const { id } = await params;
  const body = await readJson(request);

  return transaction(async (conn) => {
    const [[found]] = await conn.execute("SELECT unit_id FROM bookings WHERE booking_id = ?", [id]);
    if (!found) throw new HttpError(404, "Booking tidak ditemukan.");
    await conn.execute("SELECT unit_id FROM units WHERE unit_id = ? FOR UPDATE", [found.unit_id]);
    const [[b]] = await conn.execute("SELECT * FROM bookings WHERE booking_id = ? FOR UPDATE", [id]);
    if (["Rejected", "Cancelled"].includes(b.booking_status)) throw new HttpError(409, "Booking sudah dibatalkan.");
    if (body.version !== undefined && body.version !== JSON.parse(b.history || "[]").length) {
      throw new HttpError(409, "Data sudah diubah orang lain. Tutup detail ini, buka lagi, lalu ulangi perubahan.");
    }

    const next = {
      start_time: text(body.start_time ?? b.start_time, 5),
      end_time: text(body.end_time ?? b.end_time, 5),
      end_date: text(body.end_date ?? b.end_date, 10),
      package_hours: Number(body.package_hours ?? b.package_hours) === 12 ? 12 : 24,
      nik: text(body.nik ?? b.nik, 20),
      address: text(body.address ?? b.address, 255),
      address_ktp: text(body.address_ktp ?? b.address_ktp, 255),
      plate_number: text(body.plate_number ?? b.plate_number, 15).toUpperCase(),
      driver_name: text(body.driver_name ?? b.driver_name, 100),
      estimated_price: Number((body.estimated_price === "" ? null : body.estimated_price) ?? b.estimated_price),
      source: text(body.source ?? b.source, 20),
      source_detail: text(body.source_detail ?? b.source_detail, 100),
      // Setelah selesai, catatan kerusakan hanya diubah lewat Cek unit.
      damage_note: b.booking_status === "Completed" ? b.damage_note : text(body.damage_note ?? b.damage_note, 500),
      customer_name: text(body.customer_name ?? b.customer_name, 100),
      phone_number: text(body.phone_number ?? b.phone_number, 20),
      start_date: text(body.start_date ?? b.start_date, 10),
    };
    if (body.customer_name !== undefined && next.customer_name.length < 2) throw new HttpError(400, "Nama minimal 2 karakter.");
    if (body.phone_number !== undefined && next.phone_number !== b.phone_number && !/^(\+62|62|0)8[1-9][0-9]{6,11}$/.test(next.phone_number)) throw new HttpError(400, "Format nomor WhatsApp tidak valid.");
    if (!isValidDateStr(next.start_date)) throw new HttpError(400, "Tanggal mulai tidak valid.");
    if (!TIME.test(next.start_time) || !TIME.test(next.end_time)) throw new HttpError(400, "Format jam tidak valid.");
    const validDate = isValidDateStr(next.end_date);
    if (!validDate || `${next.end_date} ${next.end_time}` <= `${next.start_date} ${next.start_time}`) {
      throw new HttpError(400, "Waktu kembali harus setelah waktu mulai.");
    }
    if (next.nik && !/^\d{16}$/.test(next.nik)) throw new HttpError(400, "NIK harus 16 digit.");
    if ((b.picked_up_at || b.booking_status === "Completed") && ["nik", "address", "address_ktp"].some((k) => b[k] && !next[k])) {
      throw new HttpError(400, "Sewa sudah dimulai: NIK, alamat tinggal, dan alamat KTP tidak boleh dikosongkan.");
    }
    if (!Number.isInteger(next.estimated_price) || next.estimated_price < 0 || next.estimated_price > 1000000000) throw new HttpError(400, "Total biaya tidak valid.");

    if (b.booking_status === "Completed" && ["driver_name", "start_date", "start_time", "end_date", "end_time"].some((k) => next[k] !== (b[k] || ""))) {
      requireFullAccess(admin, "mengubah sopir atau waktu sewa yang sudah selesai");
      await assertHonorUnpaid(conn, id);
    }

    const partner = isPartnerBooking({ history: JSON.parse(b.history || "[]") });
    const oldEnd = `${b.end_date} ${b.end_time}`, newEnd = `${next.end_date} ${next.end_time}`;
    const durationUnit = normalizeDurationUnit(b.duration_unit);
    const hourly = durationUnit === "hour";
    const monthly = durationUnit === "month";
    const yearly = durationUnit === "year";
    const oldDuration = Number(b.duration) || 0;
    const oldUnits = Number(b.duration_value) || oldDuration || 1;
    const driverRate = b.service_addon === "driver" && oldDuration > 0
      ? Math.round(Number(b.addon_fee || 0) / oldDuration)
      : 0;
    const priceChanged = next.estimated_price !== Number(b.estimated_price);
    const extended = newEnd > oldEnd || next.start_date < b.start_date;
    const billed = billedDays(next.start_date, next.start_time, next.end_date, next.end_time);
    const elapsedHours = calcHours(`${next.start_date}T${next.start_time}`, `${next.end_date}T${next.end_time}`);
    const days = rentalDays({ oldDuration, billed, extended, priceChanged });
    const hours = hourly
      ? rentalHours({ oldHours: Number(b.duration_value) || 0, billed: elapsedHours, priceChanged })
      : null;

    // Paket bulanan/tahunan ditagih per paket; hari aktual tetap disimpan untuk honor sopir.
    let billedUnits = days.duration;
    let extraUnits = days.extra;
    if (monthly || yearly) {
      const rawUnits = monthly
        ? calendarMonthsBetween(next.start_date, next.end_date)
        : calendarYearsBetween(next.start_date, next.end_date);
      if (rawUnits < 1 || (monthly ? addMonthsISO(next.start_date, rawUnits) : addYearsISO(next.start_date, rawUnits)) !== next.end_date) {
        throw new HttpError(400, `Tanggal selesai sewa per ${monthly ? "bulan" : "tahun"} harus kelipatan ${monthly ? "bulan" : "tahun"} penuh dari tanggal mulai.`);
      }
      if (priceChanged) {
        billedUnits = Math.max(1, rawUnits);
        extraUnits = 0;
      } else {
        extraUnits = extended ? Math.max(0, rawUnits - oldUnits) : 0;
        billedUnits = oldUnits + extraUnits;
      }
    }
    // Untuk sewa per jam/bulan/tahun, "duration" (hari) hanya dipakai untuk honor sopir dan tampilan.
    const duration = (hourly || monthly || yearly) && !priceChanged
      ? Math.max(oldDuration, billed)
      : days.duration;
    const extra = hourly ? hours.extra : extraUnits;
    // Harga tidak pernah diketik admin: perpanjangan dihitung sistem, selain itu hanya owner.
    if (priceChanged) requireFullAccess(admin, "mengubah harga sewa");
    // Harga 0 berarti belum ditentukan: jangan diisi dengan biaya perpanjangan saja.
    const addExtra = !priceChanged && extra > 0 && Number(b.estimated_price) > 0;
    const extraRental = addExtra ? extra * Number(b.unit_price_snapshot) : 0;
    const extraDriverDays = monthly || yearly ? Math.max(0, billed - oldDuration) : extra;
    const extraDriver = addExtra && !hourly ? extraDriverDays * driverRate : 0;
    if (!priceChanged) next.estimated_price += extraRental + extraDriver;
    if (newEnd < oldEnd && (b.picked_up_at || b.booking_status === "Completed")) requireFullAccess(admin, "memendekkan sewa yang sudah berjalan");
    if (next.start_date !== b.start_date && b.picked_up_at) requireFullAccess(admin, "mengubah tanggal mulai sewa yang sudah berjalan");
    const start = `${next.start_date} ${next.start_time}`;
    const rescheduled = start !== `${b.start_date} ${b.start_time}` || newEnd !== oldEnd;
    const oldElapsedHours = calcHours(`${b.start_date}T${b.start_time}`, `${b.end_date}T${b.end_time}`);
    if (rescheduled && elapsedHours < MIN_RENTAL_HOURS && elapsedHours < oldElapsedHours) requireFullAccess(admin, `menyewakan kurang dari ${MIN_RENTAL_HOURS} jam`);
    const plateChanged = next.plate_number !== (b.plate_number || "");
    if (priceChanged || plateChanged || rescheduled) await assertBookingOpen(conn, b);

    if (next.plate_number) {
      const v = await findVehicle(conn, next.plate_number);
      next.plate_number = v.plate;
      if (v.unit_id !== b.unit_id) throw new HttpError(409, "Kendaraan itu bukan model yang dibooking.");
      if ((v.ownership === "Rekanan") !== partner) throw new HttpError(409, partner ? "Booking rekanan harus memakai kendaraan rekanan." : "Kendaraan rekanan hanya untuk booking rekanan.");
      if (b.booking_status === "Confirmed" && (await overlapping(conn, id, "plate_number", v.plate, start, newEnd)).length) throw new HttpError(409, "Kendaraan ini terpakai di waktu tersebut.");
    }
    if (next.driver_name && b.booking_status === "Confirmed" && (await overlapping(conn, id, "driver_name", next.driver_name, start, newEnd)).length) throw new HttpError(409, "Sopir ini sudah bertugas di waktu tersebut.");
    if (b.booking_status === "Confirmed" && !partner && (rescheduled || plateChanged)) await assertCapacity(conn, id, b.unit_id, start, newEnd, next.plate_number);
    const before = Object.fromEntries(Object.keys(next).map((k) => [k, b[k]]));
    await audit(conn, admin, "data_sewa", id, before, next);

    let pickedUp = b.picked_up_at;
    let startNote = "";
    if (body.start === true) {
      await assertNotBlacklisted(conn, next.nik);
      if (next.source !== "Website" && !next.source_detail) throw new HttpError(400, "Isi asal pelanggan: dari siapa atau dari mana.");
      if (b.booking_status !== "Confirmed") throw new HttpError(409, "Konfirmasi booking terlebih dahulu.");
      if (!next.nik || !next.address || !next.address_ktp || !next.plate_number || !next.source) throw new HttpError(400, "Lengkapi NIK, alamat tinggal, alamat KTP, plat/no. rangka, dan sumber pelanggan.");
      if (b.service_addon === "driver" && !next.driver_name) throw new HttpError(400, "Isi nama sopir.");
      if (next.start_date > nowWib().slice(0, 10)) throw new HttpError(409, `Jadwal sewa baru mulai ${next.start_date}. Ubah tanggal mulai dulu bila kendaraan diambil lebih awal.`);
      const checks = handoverChecks(b);
      const unchecked = checks.filter((c) => body.checks?.[c.key] !== true);
      if (unchecked.length) throw new HttpError(400, `Centang dulu: ${unchecked.map((c) => c.label).join(", ")}.`);
      const payLater = (await paidOf(conn, id)) <= 0;
      if (payLater && body.pay_later !== true) throw new HttpError(409, "Belum ada pembayaran tercatat. Konfirmasi bayar di akhir untuk memulai sewa.");
      const verified = checks.map((c) => c.label);
      await audit(conn, admin, "serah_terima", id, null, { diverifikasi: verified, bayar_di_akhir: payLater });
      startNote = `Unit diserahkan, sewa berjalan. Diverifikasi ${admin.username}: ${verified.join(", ")}${payLater ? ". Bayar di akhir" : ""}`;
      pickedUp = pickedUp || new Date();
    }

    const changed = rescheduled || next.customer_name !== (b.customer_name ?? "") || next.estimated_price !== Number(b.estimated_price);
    const history = JSON.parse(b.history || "[]");
    history.push({
      status: b.booking_status,
      time: new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }),
      by: admin.username,
      note: startNote ? startNote : next.start_date !== b.start_date ? `Tanggal mulai diubah dari ${b.start_date} ke ${next.start_date}` : next.customer_name !== b.customer_name || next.phone_number !== b.phone_number ? `Data pelanggan diubah (sebelumnya ${b.customer_name}, ${b.phone_number})` : next.end_date > b.end_date ? `Sewa diperpanjang sampai ${next.end_date}` : "Data sewa diperbarui",
    });

    const data = {
      ...next,
      duration,
      duration_value: hourly ? hours.hours : monthly || yearly ? billedUnits : duration,
      addon_fee: Number(b.addon_fee || 0) + extraDriver,
      ...(Number(b.rental_fee) > 0 && addExtra ? { rental_fee: Number(b.rental_fee) + extraRental, driver_fee: Number(b.driver_fee || 0) + extraDriver } : {}),
      picked_up_at: pickedUp,
      invoice_rev: b.invoice_rev + (changed && b.booking_status !== "Pending" ? 1 : 0),
      history: JSON.stringify(history),
    };
    await conn.execute(`UPDATE bookings SET ${Object.keys(data).map((k) => `${k} = ?`).join(", ")} WHERE booking_id = ?`, [...Object.values(data), id]);
    await syncPartner(conn, id);
    return { ok: true };
  });
});