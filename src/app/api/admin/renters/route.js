import { handle, HttpError, requireAdmin, audit, ownerOnly } from "@/lib/server/http";
import { transaction } from "@/lib/server/db";

export const dynamic = "force-dynamic";

// Data pribadi penyewa: hanya owner, dan setiap unduhan tercatat di log.
export const GET = handle(async (request) => {
  const admin = await requireAdmin();
  ownerOnly(admin, "mengunduh data penyewa");
  const month = new URL(request.url).searchParams.get("month") || "";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new HttpError(400, "Bulan tidak valid.");

  return transaction(async (conn) => {
    const [rows] = await conn.execute(
      `SELECT b.booking_id, b.customer_name, b.nik, b.address, b.phone_number, u.unit_name, b.plate_number,
        DATE_FORMAT(b.start_date, '%Y-%m-%d') AS start_date, b.start_time,
        DATE_FORMAT(b.end_date, '%Y-%m-%d') AS end_date, b.end_time,
        b.booking_status, b.payment_status, b.damage_note
      FROM bookings b LEFT JOIN units u ON u.unit_id = b.unit_id
      WHERE b.booking_status IN ('Confirmed', 'Completed') AND DATE_FORMAT(b.start_date, '%Y-%m') = ?
      ORDER BY b.start_date, b.start_time`,
      [month]
    );
    await audit(conn, admin, "unduh_data_penyewa", month, null, { jumlah: rows.length });
    return { rows };
  });
});
