import { HttpError } from "@/lib/server/http";

// Bulan yang sudah ditutup, dan semua bulan sebelumnya, tidak boleh berubah.
export async function assertOpen(conn, date) {
  const [rows] = await conn.execute("SELECT MAX(period) AS p FROM finance_periods");
  const last = rows[0]?.p;
  if (last && String(date).slice(0, 7) <= last) throw new HttpError(409, `Buku sampai ${last} sudah ditutup.`);
}
