import { handle, HttpError, requireAdmin, audit } from "@/lib/server/http";
import { transaction } from "@/lib/server/db";

export const dynamic = "force-dynamic";

const paid = (method) => `COALESCE((SELECT SUM(IF(f.category IN ('DP', 'Pelunasan'), f.amount, -CAST(f.amount AS SIGNED)))
  FROM finance_transactions f
  WHERE f.booking_id = b.booking_id AND f.cancel_reason IS NULL AND f.method ${method} 'Tunai'
    AND f.category IN ('DP', 'Pelunasan', 'Pengembalian DP', 'Pengembalian Lebih Bayar')), 0)`;

export const GET = handle(async (request) => {
  const admin = await requireAdmin();
  const month = new URL(request.url).searchParams.get("month") || "";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new HttpError(400, "Bulan tidak valid.");

  return transaction(async (conn) => {
    const [trips] = await conn.execute(
      `SELECT b.customer_name, b.nik, b.address, b.plate_number, u.unit_name, b.booking_status,
        DATE_FORMAT(b.start_date, '%Y-%m-%d') AS start_date, b.start_time,
        DATE_FORMAT(b.end_date, '%Y-%m-%d') AS end_date, b.end_time,
        ${paid("=")} AS cash, ${paid("<>")} AS transfer
      FROM bookings b LEFT JOIN units u ON u.unit_id = b.unit_id
      WHERE b.booking_status IN ('Confirmed', 'Completed') AND DATE_FORMAT(b.start_date, '%Y-%m') = ?
      ORDER BY b.start_date, b.start_time`,
      [month]
    );
    const [vehicles] = await conn.execute(
      "SELECT v.plate, u.unit_name FROM vehicles v LEFT JOIN units u ON u.unit_id = v.unit_id ORDER BY u.unit_name, v.plate"
    );
    await audit(conn, admin, "unduh_laporan_mobil", month, null, { jumlah: trips.length });
    return { trips, vehicles };
  });
});