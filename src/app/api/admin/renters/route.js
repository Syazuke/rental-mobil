import { handle, requireAdmin, audit, requireFullAccess } from "@/lib/server/http";
import { transaction } from "@/lib/server/db";

export const dynamic = "force-dynamic";

// Data pribadi penyewa: hanya owner, dan setiap unduhan tercatat di log.
export const GET = handle(async () => {
  const admin = await requireAdmin();
  requireFullAccess(admin, "mengunduh data penyewa");
  return transaction(async (conn) => {
    const [rows] = await conn.execute(
      `SELECT b.booking_id, b.customer_name, b.nik, b.address, b.address_ktp, b.phone_number, u.unit_name, b.plate_number,
        DATE_FORMAT(b.start_date, '%Y-%m-%d') AS start_date, b.start_time,
        DATE_FORMAT(b.end_date, '%Y-%m-%d') AS end_date, b.end_time,
        b.booking_status, b.payment_status, b.damage_note,
        (SELECT COUNT(*) FROM bookings x WHERE x.damage_note LIKE 'Rusak:%' AND (x.phone_number = b.phone_number OR (b.nik <> '' AND x.nik = b.nik))) AS damage_count
      FROM bookings b LEFT JOIN units u ON u.unit_id = b.unit_id
      WHERE b.booking_status IN ('Confirmed', 'Completed')
      ORDER BY b.start_date, b.start_time`
    );
    await audit(conn, admin, "unduh_data_penyewa", "semua", null, { jumlah: rows.length });
    return { rows };
  });
});
