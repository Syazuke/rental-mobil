import { HttpError, audit } from "@/lib/server/http";
import { assertCapacity } from "@/lib/server/fleet";
import { assertOpen } from "@/lib/server/period";
import { setBorrow } from "@/lib/server/rekan";
import { PARTNER_CUT } from "@/lib/domain/rekan";

// Konfirmasi dan pembayaran pesanan di tempat, di dalam transaksi yang sama dengan pembuatannya.
// Kalau salah satu gagal, pesanannya ikut dibatalkan.
export async function confirmWalkIn(conn, admin, bookingId, booking, { unit_source, paid, method, partner_name }) {
  const partner = unit_source === "partner";
  const partnerName = String(partner_name ?? "").trim().slice(0, 100);
  if (partner && !partnerName) throw new HttpError(400, "Isi nama rekan.");
  if (!partner) await assertCapacity(conn, bookingId, booking.unit_id, `${booking.start_date} ${booking.start_time}`, `${booking.end_date} ${booking.end_time}`);

  const history = [...booking.history, {
    status: "Confirmed",
    time: new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }),
    note: `Dikonfirmasi oleh ${admin.username} memakai unit ${partner ? "rekanan (sumber: rekanan)" : "milik sendiri (sumber: sendiri)"}`,
    unit_source: partner ? "partner" : "own",
    ...(partner ? { partner: true } : {}),
  }];
  await conn.execute("UPDATE bookings SET booking_status = 'Confirmed', history = ? WHERE booking_id = ?", [JSON.stringify(history), bookingId]);
  await audit(conn, admin, "booking", bookingId, { status: "Pending" }, { status: "Confirmed", unit_source: partner ? "partner" : "own" });

  if (partner) await setBorrow(conn, bookingId, partnerName, PARTNER_CUT);

  const amount = Number(paid) || 0;
  if (!amount) return;
  if (!Number.isInteger(amount) || amount < 0) throw new HttpError(400, "Jumlah dibayar tidak valid.");
  if (!["Tunai", "Transfer"].includes(method)) throw new HttpError(400, "Metode tidak valid.");
  if (!booking.estimated_price) throw new HttpError(409, "Harga sewa belum diisi, pembayaran belum bisa dicatat.");
  if (amount > booking.estimated_price) throw new HttpError(409, "Dibayar sekarang melebihi total sewa.");
  const date = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  await conn.execute("SELECT setting_id FROM business_settings WHERE setting_id = 1 FOR UPDATE");
  await assertOpen(conn, date);
  const category = amount >= booking.estimated_price ? "Pelunasan" : "DP";
  const [result] = await conn.execute(
    "INSERT INTO finance_transactions (trx_date, category, booking_id, description, method, amount, created_by, plate) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [date, category, bookingId, "Bayar di tempat", method, amount, admin.username, ""]
  );
  await audit(conn, admin, "tambah_transaksi", result.insertId, null, { trx_date: date, category, booking_id: bookingId, method, amount });
}