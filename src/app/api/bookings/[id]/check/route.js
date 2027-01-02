import { handle, HttpError, readJson, requireAdmin, audit, requireFullAccess, text } from "@/lib/server/http";
import { transaction } from "@/lib/server/db";
import { checkNote, readCheck } from "@/lib/domain/unitCheck";

// Hasil cek unit setelah mobil kembali.
export const PUT = handle(async (request, { params }) => {
  const admin = await requireAdmin();
  const { id } = await params;
  const body = await readJson(request);
  const damaged = body.damaged === true;
  const note = checkNote({ damaged, parts: body.parts, detail: text(body.detail, 300) });
  if (damaged && note === "Rusak:") throw new HttpError(400, "Pilih bagian yang rusak atau isi keterangannya.");

  return transaction(async (conn) => {
    const [[b]] = await conn.execute("SELECT * FROM bookings WHERE booking_id = ? FOR UPDATE", [id]);
    if (!b) throw new HttpError(404, "Booking tidak ditemukan.");
    if (b.booking_status !== "Completed") throw new HttpError(409, "Cek unit diisi setelah mobil dikembalikan.");
    if (!damaged && readCheck(b.damage_note).status === "rusak") requireFullAccess(admin, "menghapus catatan kerusakan");

    const history = JSON.parse(b.history || "[]");
    history.push({ status: b.booking_status, time: new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }), by: admin.username, note: `Cek unit: ${note}` });
    // Unit aman tidak perlu diperbaiki, jadi langsung dianggap beres.
    await conn.execute("UPDATE bookings SET damage_note = ?, vehicle_repaired = ?, history = ? WHERE booking_id = ?", [note, damaged ? 0 : 1, JSON.stringify(history), id]);
    await audit(conn, admin, "cek_unit", id, { damage_note: b.damage_note }, { damage_note: note });
    return { ok: true };
  });
});
