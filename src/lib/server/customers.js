import { HttpError } from "@/lib/server/http";

export async function assertNotBlacklisted(conn, nik) {
  if (!nik) return;
  const [rows] = await conn.execute("SELECT reason FROM customer_flags WHERE nik = ? AND level = 'blacklist' AND resolved_at IS NULL", [nik]);
  if (rows.length) throw new HttpError(409, `NIK ini masuk blacklist: ${rows[0].reason}. Hanya owner yang bisa mencabutnya di menu Pelanggan.`);
}
