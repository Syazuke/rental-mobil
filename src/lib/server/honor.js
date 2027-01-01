import { HttpError } from "@/lib/server/http";

export async function assertHonorUnpaid(conn, bookingId) {
  const [paid] = await conn.execute("SELECT p.id FROM finance_payroll p JOIN finance_transactions t ON t.id = p.trx_id AND t.cancel_reason IS NULL WHERE FIND_IN_SET(?, p.trip_ids)", [bookingId]);
  if (paid.length) throw new HttpError(409, "Honor sopir perjalanan ini sudah dibayar. Batalkan transaksi gajinya dulu.");
}
