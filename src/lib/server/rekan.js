import { BORROW, LEND, isDaily, partnerShare } from "@/lib/domain/rekan";

// Dipanggil setiap kali pesanan dikonfirmasi atau diubah, supaya angka rekan selalu mengikuti durasi.
export async function syncPartner(conn, bookingId) {
  const [[b]] = await conn.execute("SELECT * FROM bookings WHERE booking_id = ?", [bookingId]);
  if (!b?.partner_name || !isDaily(b) || !b.unit_price_snapshot) return;
  const share = partnerShare(b.unit_price_snapshot, b.duration, b.partner_cut);
  if (b.partner_direction === BORROW) {
    await conn.execute(
      "INSERT INTO finance_booking_extras (booking_id, extra, partner_cost, note) VALUES (?, 0, ?, '') ON DUPLICATE KEY UPDATE partner_cost = VALUES(partner_cost)",
      [bookingId, share]
    );
  } else if (b.partner_direction === LEND) {
    await conn.execute("UPDATE bookings SET estimated_price = ?, rental_fee = 0 WHERE booking_id = ?", [share, bookingId]);
  }
}

export async function setBorrow(conn, bookingId, partnerName, cut) {
  await conn.execute("UPDATE bookings SET partner_name = ?, partner_direction = ?, partner_cut = ? WHERE booking_id = ?", [partnerName, BORROW, cut, bookingId]);
  await syncPartner(conn, bookingId);
}

export async function clearBorrow(conn, bookingId) {
  const [result] = await conn.execute("UPDATE bookings SET partner_name = '', partner_direction = '' WHERE booking_id = ? AND partner_direction = ?", [bookingId, BORROW]);
  if (result.affectedRows) await conn.execute("UPDATE finance_booking_extras SET partner_cost = 0 WHERE booking_id = ?", [bookingId]);
}