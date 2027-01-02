import { billing } from "@/lib/domain/finance";
import { readCheck } from "@/lib/domain/unitCheck";
import { query } from "@/lib/server/db";
import { normalizeWhatsAppNumber } from "@/lib/utils/whatsapp";

import { LATE_GRACE_HOURS } from "@/lib/domain/lateFee";
const toTime = (value) => Date.parse(`${value.replace(" ", "T")}+07:00`);
const marks = (list) => list.map(() => "?").join(", ");

// Sewa sebelumnya milik penyewa yang sama (NIK atau nomor HP).
export async function renterHistory({ booking_id, nik, phone_number }) {
  const intl = normalizeWhatsAppNumber(phone_number);
  const phones = intl ? [intl, `+${intl}`, `0${intl.slice(2)}`] : [phone_number];
  const rows = await query(
    `SELECT b.*, u.unit_name FROM bookings b LEFT JOIN units u ON u.unit_id = b.unit_id
    WHERE b.booking_id <> ? AND b.partner_direction <> 'pinjamkan' AND (b.picked_up_at IS NOT NULL OR b.booking_status = 'Completed')
      AND (b.phone_number IN (${marks(phones)})${nik ? " OR b.nik = ?" : ""})
    ORDER BY b.start_date DESC`,
    [booking_id, ...phones, ...(nik ? [nik] : [])]
  );
  if (!rows.length) return [];

  const ids = rows.map((r) => r.booking_id);
  const payments = await query(`SELECT * FROM finance_transactions WHERE booking_id IN (${marks(ids)}) AND cancel_reason IS NULL`, ids);
  const extras = await query(`SELECT * FROM finance_booking_extras WHERE booking_id IN (${marks(ids)})`, ids);

  return rows.map((r) => ({
    booking_id: r.booking_id,
    customer_name: r.customer_name,
    unit_name: r.unit_name || r.unit_id,
    unit_id: r.unit_id,
    service_package: r.service_package,
    service_addon: r.service_addon,
    start_date: r.start_date,
    matched: nik && r.nik === nik ? "NIK" : "No. HP",
    other_nik: Boolean(nik && r.nik && r.nik !== nik),
    running: r.booking_status !== "Completed",
    check: readCheck(r.damage_note || "").status,
    damage_note: r.damage_note || "",
    late: Boolean(r.returned_at) && toTime(r.returned_at) - toTime(`${r.end_date} ${r.end_time}`) > LATE_GRACE_HOURS * 3600000,
    due: billing(r, payments, extras).due,
  }));
}