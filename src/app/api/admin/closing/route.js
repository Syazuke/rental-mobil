import { canSeePayroll } from "@/lib/domain/roles";
import { handle, HttpError, readJson, requireAdmin, audit, requireFullAccess, text } from "@/lib/server/http";
import { query, transaction } from "@/lib/server/db";
import { cashSign } from "@/lib/domain/finance";
import { isValidDateStr } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
const cashUntil = (rows, date) => rows.filter((r) => r.method === "Tunai" && !r.cancel_reason && r.trx_date <= date).reduce((n, r) => n + cashSign(r.category) * Number(r.amount), 0);

export const GET = handle(async () => {
  // "Menurut sistem" memuat gaji, jadi hanya untuk yang boleh melihat gaji.
  const salary = canSeePayroll((await requireAdmin()).role);
  const counts = await query("SELECT * FROM finance_cash_counts ORDER BY count_date DESC LIMIT 62");
  const periods = await query("SELECT * FROM finance_periods ORDER BY period DESC");
  if (!salary) return { counts: counts.map(({ count_date, counted, note, counted_by }) => ({ count_date, counted, note, counted_by })), periods };
  const rows = await query("SELECT trx_date, category, method, amount, cancel_reason FROM finance_transactions");
  return { periods, counts: counts.map((c) => ({ ...c, now: cashUntil(rows, c.count_date) })) };
});

export const POST = handle(async (request) => {
  const admin = await requireAdmin();
  const body = await readJson(request);

  await transaction(async (conn) => {
    await conn.execute("SELECT setting_id FROM business_settings WHERE setting_id = 1 FOR UPDATE");

    if (body.action === "count") {
      const date = text(body.date, 10);
      const counted = Number(body.counted);
      const age = (Date.parse(today()) - Date.parse(date)) / 86400000;
      if (!isValidDateStr(date) || age < 0) throw new HttpError(400, "Tanggal tidak valid.");
      if (age > 1) requireFullAccess(admin, "menutup kas lebih dari 1 hari ke belakang");
      if (body.counted === "" || !Number.isInteger(counted) || counted < 0 || counted > 4000000000) throw new HttpError(400, "Isi jumlah uang tunai yang dihitung.");
      const [old] = await conn.execute("SELECT * FROM finance_cash_counts WHERE count_date = ?", [date]);
      if (old.length) requireFullAccess(admin, "menghitung ulang kas yang sudah ditutup");
      const [rows] = await conn.execute("SELECT trx_date, category, method, amount, cancel_reason FROM finance_transactions");
      await audit(conn, admin, "tutup_kas", date, old[0], { counted });
      await conn.execute(
        "INSERT INTO finance_cash_counts (count_date, counted, expected, note, counted_by) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE counted = VALUES(counted), expected = VALUES(expected), note = VALUES(note), counted_by = VALUES(counted_by)",
        [date, counted, cashUntil(rows, date), text(body.note), admin.username]
      );
      return;
    }

    requireFullAccess(admin, "menutup atau membuka buku");
    const period = text(body.period, 7);
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) throw new HttpError(400, "Bulan tidak valid.");
    if (body.action === "close") {
      if (period >= today().slice(0, 7)) throw new HttpError(400, "Hanya bulan yang sudah lewat yang bisa ditutup.");
      await conn.execute("INSERT IGNORE INTO finance_periods (period, closed_by) VALUES (?, ?)", [period, admin.username]);
    } else if (body.action === "open") {
      if (!text(body.reason)) throw new HttpError(400, "Alasan wajib diisi.");
      await conn.execute("DELETE FROM finance_periods WHERE period >= ?", [period]);
    } else throw new HttpError(400, "Aksi tidak dikenal.");
    await audit(conn, admin, body.action === "close" ? "tutup_buku" : "buka_buku", period, null, { reason: text(body.reason) });
  });
  return { ok: true };
});
