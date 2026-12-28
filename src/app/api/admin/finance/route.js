import { handle, HttpError, readJson, requireAdmin, text } from "@/lib/server/http";
import { query, transaction } from "@/lib/server/db";
import { BOOKING_REQUIRED, CATEGORIES, OLD_DP } from "@/lib/domain/finance";

export const dynamic = "force-dynamic";

export const GET = handle(async () => {
  const owner = (await requireAdmin()).role === "owner";
  const [rows, extras, payroll] = await Promise.all([
    query(`SELECT * FROM finance_transactions ${owner ? "" : "WHERE category <> 'Gaji'"} ORDER BY trx_date, id`),
    query("SELECT * FROM finance_booking_extras"),
    owner ? query("SELECT * FROM finance_payroll ORDER BY period, id") : [],
  ]);
  return { rows, extras, payroll };
});

export const POST = handle(async (request) => {
  const admin = await requireAdmin();
  const body = await readJson(request);
  const owner = admin.role === "owner";
  if (!owner && (["payroll", "pay"].includes(body.action) || body.category === "Gaji")) {
    throw new HttpError(403, "Hanya owner yang bisa mengelola gaji.");
  }

  if (body.cancel_id) {
    const reason = text(body.reason);
    if (!reason) throw new HttpError(400, "Alasan batal wajib diisi.");
    await query(`UPDATE finance_transactions SET cancel_reason = ? WHERE id = ? AND cancel_reason IS NULL ${owner ? "" : "AND category <> 'Gaji'"}`, [reason, Number(body.cancel_id) || 0]);
    return { ok: true };
  }

  const money = (v) => {
    const n = Number(v || 0);
    if (!Number.isInteger(n) || n < 0 || n > 1000000000) throw new HttpError(400, "Nominal tidak valid.");
    return n;
  };

  if (body.action === "extra") {
    const id = text(body.booking_id, 30);
    const [found] = await query("SELECT booking_id FROM bookings WHERE booking_id = ?", [id]);
    if (!found) throw new HttpError(404, "Booking tidak ditemukan.");
    await query(
      "INSERT INTO finance_booking_extras (booking_id, extra, partner_cost, note) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE extra = VALUES(extra), partner_cost = VALUES(partner_cost), note = VALUES(note)",
      [id, money(body.extra), money(body.partner_cost), text(body.note)]
    );
    return { ok: true };
  }

  if (body.action === "payroll") {
    const name = text(body.name, 100);
    const period = text(body.period, 7);
    const parts = [money(body.salary), money(body.allowance), money(body.bonus), money(body.deduction)];
    if (!name || !/^\d{4}-\d{2}$/.test(period)) throw new HttpError(400, "Nama dan bulan wajib diisi.");
    if (parts[0] + parts[1] + parts[2] - parts[3] <= 0) throw new HttpError(400, "Total gaji harus lebih dari 0.");
    await query("INSERT INTO finance_payroll (period, name, salary, allowance, bonus, deduction) VALUES (?, ?, ?, ?, ?, ?)", [period, name, ...parts]);
    return { ok: true };
  }

  if (body.action === "pay") {
    if (!["Tunai", "Transfer"].includes(body.method)) throw new HttpError(400, "Metode tidak valid.");
    await transaction(async (conn) => {
      const [[p]] = await conn.execute("SELECT * FROM finance_payroll WHERE id = ? FOR UPDATE", [Number(body.id) || 0]);
      if (!p) throw new HttpError(404, "Data gaji tidak ditemukan.");
      const [[old]] = await conn.execute("SELECT id FROM finance_transactions WHERE id = ? AND cancel_reason IS NULL", [p.trx_id || 0]);
      if (old) throw new HttpError(409, "Gaji ini sudah dibayar.");
      const [result] = await conn.execute(
        "INSERT INTO finance_transactions (trx_date, category, description, method, amount, created_by) VALUES (?, 'Gaji', ?, ?, ?, ?)",
        [new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" }), `Gaji ${p.name} ${p.period}`, body.method, p.salary + p.allowance + p.bonus - p.deduction, admin.username]
      );
      await conn.execute("UPDATE finance_payroll SET trx_id = ? WHERE id = ?", [result.insertId, p.id]);
    });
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
