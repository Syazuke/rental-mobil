import { handle, HttpError, readJson, requireAdmin, text } from "@/lib/server/http";
import { query } from "@/lib/server/db";
import { BOOKING_REQUIRED, CATEGORIES, OLD_DP } from "@/lib/finance";

export const dynamic = "force-dynamic";

export const GET = handle(async () => {
  await requireAdmin();
  return { rows: await query("SELECT * FROM finance_transactions ORDER BY trx_date, id") };
});

export const POST = handle(async (request) => {
  const admin = await requireAdmin();
  const body = await readJson(request);

  if (body.cancel_id) {
    const reason = text(body.reason);
    if (!reason) throw new HttpError(400, "Alasan batal wajib diisi.");
    await query("UPDATE finance_transactions SET cancel_reason = ? WHERE id = ? AND cancel_reason IS NULL", [reason, Number(body.cancel_id) || 0]);
    return { ok: true };
  }

  const date = text(body.trx_date, 10);
  const amount = Number(body.amount);
  const category = body.category;
  const bookingId = text(body.booking_id, 30) || null;
  const method = category === OLD_DP ? "-" : body.method;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) throw new HttpError(400, "Tanggal tidak valid.");
  if (!CATEGORIES.includes(category)) throw new HttpError(400, "Kategori tidak valid.");
  if (category !== OLD_DP && !["Tunai", "Transfer"].includes(method)) throw new HttpError(400, "Metode tidak valid.");
  if (!Number.isInteger(amount) || amount <= 0 || amount > 1000000000) throw new HttpError(400, "Jumlah harus lebih dari 0.");
  if (BOOKING_REQUIRED.includes(category) && !bookingId) throw new HttpError(400, "Kode booking wajib dipilih.");
  if (bookingId) {
    const [found] = await query("SELECT booking_id FROM bookings WHERE booking_id = ?", [bookingId]);
    if (!found) throw new HttpError(404, "Booking tidak ditemukan.");
  }

  await query(
    "INSERT INTO finance_transactions (trx_date, category, booking_id, description, method, amount, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [date, category, bookingId, text(body.description), method, amount, admin.username]
  );
  return { ok: true };
});
