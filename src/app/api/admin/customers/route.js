import { hasFullAccess } from "@/lib/domain/roles";
import { handle, HttpError, readJson, requireAdmin, audit, requireFullAccess, text } from "@/lib/server/http";
import { query, transaction } from "@/lib/server/db";
import { customerList, phoneKey } from "@/lib/domain/customers";
import { renterHistory } from "@/lib/server/renterHistory";
import { renterProfile } from "@/lib/server/renterProfile";

async function everyone() {
  const [bookings, payments, extras, flags] = await Promise.all([
    query("SELECT * FROM bookings WHERE partner_direction <> 'pinjamkan'"),
    query("SELECT * FROM finance_transactions WHERE cancel_reason IS NULL"),
    query("SELECT * FROM finance_booking_extras"),
    query("SELECT * FROM customer_flags ORDER BY id DESC"),
  ]);
  return customerList({ bookings, payments, extras, flags });
}

// Admin hanya melihat 4 angka terakhir NIK orang lain.
const mask = (nik) => (nik ? `************${nik.slice(-4)}` : "");
const masked = (p, i) => ({ ...p, key: `p${i}`, nik: mask(p.nik), flags: p.flags.map((f) => ({ ...f, nik: mask(f.nik) })) });

export const GET = handle(async (request) => {
  const admin = await requireAdmin();
  const params = new URL(request.url).searchParams;
  const nik = text(params.get("nik"), 16);
  const phone = text(params.get("phone"), 20);
  const people = await everyone();
  // Cek satu orang saat admin mengisi data sewa.
  if (nik || phone) {
    const byNik = /^\d{16}$/.test(nik) ? people.find((p) => p.nik === nik) : null;
    const byPhone = phone ? people.filter((p) => p !== byNik && p.phone && phoneKey(p.phone) === phoneKey(phone)) : [];
    const full = /^\d{16}$/.test(nik) ? nik : "";
    const [profile, history] = await Promise.all([
      full ? renterProfile(full) : null,
      renterHistory({ booking_id: text(params.get("exclude"), 30), nik: full, phone_number: phone }),
    ]);
    return { match: byNik ? masked(byNik, 0) : null, samePhone: byPhone.map(masked), profile, history };
  }
  const q = text(params.get("q"), 100).toLowerCase();
  const found = q ? people.filter((p) => [p.nik, p.name, p.phone].some((v) => String(v).toLowerCase().includes(q))) : people;
  const owner = hasFullAccess(admin.role);
  return { owner, rows: found.map((p) => (owner ? p : masked(p, found.indexOf(p)))) };
});

export const POST = handle(async (request) => {
  const admin = await requireAdmin();
  const body = await readJson(request);

  return transaction(async (conn) => {
    if (body.resolve_id !== undefined) {
      requireFullAccess(admin, "mencabut catatan pelanggan");
      const note = text(body.note, 500);
      if (!note) throw new HttpError(400, "Alasan pencabutan wajib diisi.");
      const [[flag]] = await conn.execute("SELECT * FROM customer_flags WHERE id = ? FOR UPDATE", [Number(body.resolve_id) || 0]);
      if (!flag || flag.resolved_at) throw new HttpError(404, "Catatan tidak ditemukan atau sudah dicabut.");
      await conn.execute("UPDATE customer_flags SET resolved_at = NOW(), resolved_by = ?, resolved_note = ? WHERE id = ?", [admin.username, note, flag.id]);
      await audit(conn, admin, "cabut_catatan_pelanggan", flag.id, flag, { note });
      return { ok: true };
    }

    const data = {
      nik: text(body.nik, 20),
      name: text(body.name, 100),
      phone_number: text(body.phone_number, 20),
      level: body.level === "blacklist" ? "blacklist" : "bermasalah",
      reason: text(body.reason, 500),
    };
    if (!/^\d{16}$/.test(data.nik)) throw new HttpError(400, "NIK harus 16 digit.");
    if (data.name.length < 2) throw new HttpError(400, "Nama minimal 2 karakter.");
    if (data.reason.length < 5) throw new HttpError(400, "Tulis alasan yang jelas: kejadian apa dan kapan.");
    if (data.level === "blacklist") requireFullAccess(admin, "memasukkan pelanggan ke blacklist");
    const [same] = await conn.execute("SELECT id FROM customer_flags WHERE nik = ? AND level = ? AND reason = ? AND resolved_at IS NULL FOR UPDATE", [data.nik, data.level, data.reason]);
    if (same.length) throw new HttpError(409, "Catatan yang sama sudah ada.");
    const keys = Object.keys(data);
    await conn.execute(`INSERT INTO customer_flags (${keys.join(", ")}, created_by) VALUES (${keys.map(() => "?").join(", ")}, ?)`, [...Object.values(data), admin.username]);
    await audit(conn, admin, "catatan_pelanggan", data.nik, null, data);
    return { ok: true };
  });
});