import { syncPartner } from "@/lib/server/rekan";
import { handle, HttpError, readJson, requireAdmin, audit, ownerOnly, text } from "@/lib/server/http";
import { query, transaction } from "@/lib/server/db";
import { driverHonor, paidTripIds } from "@/lib/domain/payroll";
import { assertBookingOpen, assertOpen } from "@/lib/server/period";
import { adminMayCancel, breaksBalance, depositHeld } from "@/lib/domain/guards";
import { BOOKING_REQUIRED, CATEGORIES, EXPENSES, billing, NON_CASH, OWNER_CATEGORIES, REFUNDS } from "@/lib/domain/finance";
import { isValidDateStr } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export const GET = handle(async () => {
  const owner = (await requireAdmin()).role === "owner";
  const [rows, extras, payroll, assets] = await Promise.all([
    query(`SELECT * FROM finance_transactions ${owner ? "" : "WHERE category NOT IN ('Gaji', 'Saldo Awal', 'Setoran Owner', 'Ambil Owner', 'Angsuran Kendaraan', 'Bunga Angsuran', 'Utang Awal Kendaraan', 'Beli Kendaraan')"} ORDER BY trx_date, id`),
    query("SELECT * FROM finance_booking_extras"),
    !owner ? [] : query("SELECT p.*, t.id IS NOT NULL AS paid, t.created_by AS paid_by, (SELECT a.username FROM audit_log a WHERE a.action = 'tambah_gaji' AND CAST(a.ref AS UNSIGNED) = p.id ORDER BY a.id DESC LIMIT 1) AS input_by FROM finance_payroll p LEFT JOIN finance_transactions t ON t.id = p.trx_id AND t.cancel_reason IS NULL ORDER BY p.period, p.id"),
    !owner ? [] : query("SELECT * FROM finance_assets ORDER BY plate"),
  ]);
  // Admin ikut menerima tarif rekanan: ia mencatat pembayarannya dan perlu tahu sisa utangnya.
  return { rows, extras, payroll, assets };
});

export const POST = handle(async (request) => {
  const admin = await requireAdmin();
  const body = await readJson(request);
  const owner = admin.role === "owner";
  if (!owner && (["payroll", "payroll_delete", "pay"].includes(body.action) || body.category === "Gaji")) {
    throw new HttpError(403, "Hanya owner yang bisa mengelola gaji.");
  }

  if (body.cancel_id) {
    const reason = text(body.reason);
    if (!reason) throw new HttpError(400, "Alasan batal wajib diisi.");
    await transaction(async (conn) => {
      const [[row]] = await conn.execute("SELECT * FROM finance_transactions WHERE id = ? AND cancel_reason IS NULL FOR UPDATE", [Number(body.cancel_id) || 0]);
      if (!row) throw new HttpError(404, "Transaksi aktif tidak ditemukan.");
      const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
      if (OWNER_CATEGORIES.includes(row.category) || !adminMayCancel(row, admin.username, today)) ownerOnly(admin, "membatalkan transaksi ini");
      await assertOpen(conn, row.trx_date);
      if (row.booking_id) {
        const [related] = await conn.execute("SELECT * FROM finance_transactions WHERE booking_id = ? AND cancel_reason IS NULL", [row.booking_id]);
        if (breaksBalance(related, row.id)) throw new HttpError(409, "Batalkan dulu pengembalian yang terkait.");
      }
      await conn.execute("UPDATE finance_transactions SET cancel_reason = ?, cancelled_by = ?, cancelled_at = NOW() WHERE id = ?", [reason, admin.username, row.id]);
      await audit(conn, admin, "batal_transaksi", row.id, row, { reason });
    });
    return { ok: true };
  }

  const money = (v, max = 1000000000) => {
    const n = Number(v || 0);
    if (!Number.isInteger(n) || n < 0 || n > max) throw new HttpError(400, "Nominal tidak valid.");
    return n;
  };

  if (body.action === "asset" || body.action === "asset_delete") {
    ownerOnly(admin, "mengelola aset");
    await transaction(async (conn) => {
      if (body.action === "asset_delete") {
        const [[old]] = await conn.execute("SELECT * FROM finance_assets WHERE id = ? FOR UPDATE", [Number(body.id) || 0]);
        if (!old) throw new HttpError(404, "Aset tidak ditemukan.");
        await assertOpen(conn, String(old.start_date).slice(0, 10));
        await audit(conn, admin, "hapus_aset", old.id, old, null);
        await conn.execute("DELETE FROM finance_assets WHERE id = ?", [old.id]);
        return;
      }
      const plate = text(body.plate, 20);
      const start = text(body.start_date, 10);
      const source = body.source === "baru" ? "baru" : "lama";
      const cost = money(body.cost, 4000000000);
      const residual = money(body.residual, 4000000000);
      const months = Number(body.months);
      const financed = source === "baru" ? money(body.financed, 4000000000) : 0;
      if (!plate || !isValidDateStr(start) || cost <= residual || financed > cost || !Number.isInteger(months) || months < 1 || months > 240) throw new HttpError(400, "Data aset tidak valid.");
      await assertOpen(conn, start);
      const [dupe] = await conn.execute("SELECT id FROM finance_assets WHERE plate = ? FOR UPDATE", [plate]);
      if (dupe.length) throw new HttpError(409, "Kendaraan ini sudah tercatat sebagai aset.");
      const [result] = await conn.execute("INSERT INTO finance_assets (plate, source, start_date, cost, residual, months, financed) VALUES (?, ?, ?, ?, ?, ?, ?)", [plate, source, start, cost, residual, months, financed]);
      await audit(conn, admin, "tambah_aset", result.insertId, null, { plate, cost, months });
    });
    return { ok: true };
  }

  if (body.action === "extra") {
    const id = text(body.booking_id, 30);
    await transaction(async (conn) => {
    await conn.execute("SELECT setting_id FROM business_settings WHERE setting_id = 1 FOR UPDATE");
    const [[found]] = await conn.execute("SELECT * FROM bookings WHERE booking_id = ?", [id]);
    if (!found) throw new HttpError(404, "Booking tidak ditemukan.");
    if (["Cancelled", "Rejected"].includes(found.booking_status)) throw new HttpError(409, "Booking sudah batal. Denda tidak bisa ditambahkan; gunakan Uang Muka Hangus.");
    await assertBookingOpen(conn, found);
    const [[old]] = await conn.execute("SELECT * FROM finance_booking_extras WHERE booking_id = ? FOR UPDATE", [id]);
    const partnerCost = owner ? money(body.partner_cost) : old?.partner_cost || 0;
    if (!owner && money(body.partner_cost) && money(body.partner_cost) !== partnerCost) ownerOnly(admin, "mengisi tarif rekanan");
    if (old && money(body.extra) < old.extra) ownerOnly(admin, "mengurangi denda");
    await audit(conn, admin, "denda_rekanan", id, old, { extra: money(body.extra), partner_cost: partnerCost, note: text(body.note) });
    await conn.execute(
      "INSERT INTO finance_booking_extras (booking_id, extra, partner_cost, note) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE extra = VALUES(extra), partner_cost = VALUES(partner_cost), note = VALUES(note)",
      [id, money(body.extra), partnerCost, text(body.note)]
    );
    await syncPartner(conn, id);
    });
    return { ok: true };
  }

  if (body.action === "payroll") {
    const name = text(body.name, 100);
    const period = text(body.period, 7);
    const parts = [money(body.salary), money(body.allowance), money(body.bonus), money(body.deduction)];
    if (!name || !/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) throw new HttpError(400, "Nama dan bulan wajib diisi.");
    await transaction(async (conn) => {
      await conn.execute("SELECT setting_id FROM business_settings WHERE setting_id = 1 FOR UPDATE");
      const [dupe] = await conn.execute("SELECT id FROM finance_payroll WHERE period = ? AND name = ? FOR UPDATE", [period, name]);
      if (dupe.length) throw new HttpError(409, "Gaji orang ini untuk bulan itu sudah ada.");
      const [result] = await conn.execute("INSERT INTO finance_payroll (period, name, salary, allowance, bonus, deduction) VALUES (?, ?, ?, ?, ?, ?)", [period, name, ...parts]);
      await audit(conn, admin, "tambah_gaji", result.insertId, null, { period, name, parts });
    });
    return { ok: true };
  }

  if (body.action === "payroll_delete") {
    await transaction(async (conn) => {
      const [[p]] = await conn.execute("SELECT * FROM finance_payroll WHERE id = ? FOR UPDATE", [Number(body.id) || 0]);
      if (!p) throw new HttpError(404, "Data gaji tidak ditemukan.");
      const [[old]] = await conn.execute("SELECT id FROM finance_transactions WHERE id = ? AND cancel_reason IS NULL", [p.trx_id || 0]);
      if (old) throw new HttpError(409, "Gaji yang sudah dibayar tidak bisa dihapus.");
      await audit(conn, admin, "hapus_gaji", p.id, p, null);
      await conn.execute("DELETE FROM finance_payroll WHERE id = ?", [p.id]);
    });
    return { ok: true };
  }

  if (body.action === "pay") {
    if (!["Tunai", "Transfer"].includes(body.method)) throw new HttpError(400, "Metode tidak valid.");
    await transaction(async (conn) => {
      // Satu pembayaran pada satu waktu, supaya satu perjalanan tidak dibayar dua kali.
      await conn.execute("SELECT setting_id FROM business_settings WHERE setting_id = 1 FOR UPDATE");
      const [[p]] = await conn.execute("SELECT * FROM finance_payroll WHERE id = ? FOR UPDATE", [Number(body.id) || 0]);
      if (!p) throw new HttpError(404, "Data gaji tidak ditemukan.");
      const [[old]] = await conn.execute("SELECT id FROM finance_transactions WHERE id = ? AND cancel_reason IS NULL", [p.trx_id || 0]);
      if (old) throw new HttpError(409, "Gaji ini sudah dibayar.");
      const [paidRows] = await conn.execute("SELECT p.trip_ids FROM finance_payroll p JOIN finance_transactions t ON t.id = p.trx_id AND t.cancel_reason IS NULL");
      const [trips] = await conn.execute("SELECT booking_id, booking_status, picked_up_at, driver_name, end_date, duration FROM bookings WHERE booking_status = 'Completed' AND driver_name <> ''");
      const honor = driverHonor(trips, paidTripIds(paidRows, () => true), p.name, p.period);
      const amount = p.salary + p.allowance + p.bonus - p.deduction + honor.pay;
      if (amount <= 0) throw new HttpError(400, "Total gaji harus lebih dari 0.");
      const [result] = await conn.execute(
        "INSERT INTO finance_transactions (trx_date, category, description, method, amount, created_by) VALUES (?, 'Gaji', ?, ?, ?, ?)",
        [new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" }), `Gaji ${p.name} ${p.period}`, body.method, amount, admin.username]
      );
      await conn.execute("UPDATE finance_payroll SET trx_id = ?, driver_days = ?, driver_pay = ?, trip_ids = ? WHERE id = ?", [result.insertId, honor.days, honor.pay, honor.ids.join(","), p.id]);
      await audit(conn, admin, "bayar_gaji", p.id, null, { amount, ...honor });
    });
    return { ok: true };
  }

  const date = text(body.trx_date, 10);
  const amount = Number(body.amount);
  const category = body.category;
  const bookingId = text(body.booking_id, 30) || null;
  const method = NON_CASH.includes(category) ? "-" : body.method;
  if (!isValidDateStr(date)) throw new HttpError(400, "Tanggal tidak valid.");
  const age = (Date.parse(new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" })) - Date.parse(date)) / 86400000;
  if (age < 0) throw new HttpError(400, "Tanggal tidak boleh di masa depan.");
  if (age > 2) ownerOnly(admin, "mencatat transaksi lebih dari 2 hari ke belakang");
  if (!CATEGORIES.includes(category)) throw new HttpError(400, "Kategori tidak valid.");
  if (OWNER_CATEGORIES.includes(category)) ownerOnly(admin, `mencatat ${category}`);
  if (!NON_CASH.includes(category) && !["Tunai", "Transfer"].includes(method)) throw new HttpError(400, "Metode tidak valid.");
  if (!Number.isInteger(amount) || amount <= 0 || amount > 1000000000) throw new HttpError(400, "Jumlah harus lebih dari 0.");
  if (BOOKING_REQUIRED.includes(category) && !bookingId) throw new HttpError(400, "Kode booking wajib dipilih.");
  if (EXPENSES.includes(category) && category !== "Sewa unit rekanan" && amount > 500000) ownerOnly(admin, "mencatat pengeluaran di atas Rp500.000");

  if (category === "Lain-lain" && !text(body.description)) throw new HttpError(400, "Keterangan wajib diisi untuk Lain-lain.");

  await transaction(async (conn) => {
    // Satu penulis pada satu waktu, supaya klik ganda dan lebih bayar tidak lolos.
    await conn.execute("SELECT setting_id FROM business_settings WHERE setting_id = 1 FOR UPDATE");
    await assertOpen(conn, date);
    const limited = EXPENSES.filter((c) => c !== "Sewa unit rekanan");
    if (!owner && limited.includes(category)) {
      const [[spent]] = await conn.execute(`SELECT COALESCE(SUM(amount), 0) AS n FROM finance_transactions WHERE created_by = ? AND created_at >= CURDATE() AND cancel_reason IS NULL AND category IN (${limited.map(() => "?").join(", ")})`, [admin.username, ...limited]);
      if (Number(spent.n) + amount > 500000) ownerOnly(admin, "mencatat pengeluaran lebih dari Rp500.000 dalam sehari");
    }
    const [same] = await conn.execute("SELECT id FROM finance_transactions WHERE category = ? AND amount = ? AND IFNULL(booking_id, '') = ? AND description = ? AND cancel_reason IS NULL AND created_at > NOW() - INTERVAL 60 SECOND FOR UPDATE", [category, amount, bookingId || "", text(body.description)]);
    if (same.length) throw new HttpError(409, "Transaksi sama baru saja dicatat. Beri keterangan berbeda bila memang dua.");
    if (bookingId) {
      const [[b]] = await conn.execute("SELECT * FROM bookings WHERE booking_id = ?", [bookingId]);
      if (!b) throw new HttpError(404, "Booking tidak ditemukan.");
      const [rows] = await conn.execute("SELECT * FROM finance_transactions WHERE booking_id = ? AND cancel_reason IS NULL", [bookingId]);
      const [extras] = await conn.execute("SELECT * FROM finance_booking_extras WHERE booking_id = ?", [bookingId]);
      const bill = billing({ ...b, booking_status: b.booking_status === "Pending" ? "Confirmed" : b.booking_status }, rows, extras);
      if (["DP", "Pelunasan"].includes(category)) {
        if (["Cancelled", "Rejected"].includes(b.booking_status)) throw new HttpError(409, "Booking sudah batal.");
        if (!bill.total) throw new HttpError(409, "Harga sewa booking ini belum diisi. Minta owner mengisi total biaya dulu.");
        if (amount > bill.due) throw new HttpError(409, `Melebihi sisa tagihan (${bill.due}).`);
        if (category === "Pelunasan" && amount < bill.due) throw new HttpError(409, `Pelunasan harus sebesar sisa tagihan (${bill.due}). Untuk bayar sebagian pilih DP.`);
      }
      if (category.startsWith("Pengembalian") && amount > bill.paid - bill.forfeited) throw new HttpError(409, `Melebihi uang yang sudah dibayar (${bill.paid}).`);
      if (category === "Uang Muka Hangus") {
        if (!["Cancelled", "Rejected"].includes(b.booking_status)) throw new HttpError(409, "Hanya untuk booking batal.");
        if (amount > bill.paid - bill.forfeited) throw new HttpError(409, `Melebihi uang muka yang tersisa (${bill.paid - bill.forfeited}).`);
      }
      if (category === "Jaminan Dikembalikan" && amount > depositHeld(rows)) throw new HttpError(409, `Melebihi jaminan yang dipegang (${depositHeld(rows)}).`);
      if (category === "Sewa unit rekanan" && amount > bill.owed) throw new HttpError(409, "Melebihi utang rekanan yang disetujui owner.");
    }
    if ([...REFUNDS, "Uang Muka Hangus"].includes(category) && !text(body.description)) throw new HttpError(400, "Alasan wajib diisi.");
    const [result] = await conn.execute(
      "INSERT INTO finance_transactions (trx_date, category, booking_id, description, method, amount, created_by, plate) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [date, category, bookingId, text(body.description), method, amount, admin.username, text(body.plate, 20)]
    );
    await audit(conn, admin, "tambah_transaksi", result.insertId, null, { trx_date: date, category, booking_id: bookingId, method, amount });
  });
  return { ok: true };
});