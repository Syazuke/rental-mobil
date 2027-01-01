// Denda telat: toleransi 1 jam, setiap jam berikutnya (yang sudah mulai berjalan) 10% tarif harian.
export const LATE_GRACE_HOURS = 1;
export const LATE_FEE_RATE = 0.1;

export function lateFee(booking, unit, now = new Date()) {
  if (booking?.booking_status !== "Confirmed" || !booking.picked_up_at) return { hours: 0, fee: 0 };
  const due = Date.parse(`${booking.end_date}T${booking.end_time || "08:00"}:00+07:00`);
  const minutes = Math.floor((now.getTime() - due) / 60000);
  const hours = Math.max(0, Math.ceil(minutes / 60) - LATE_GRACE_HOURS);
  // Sewa harian memakai harga saat dipesan; jenis lain memakai tarif harian unit.
  const daily = (booking.duration_unit || "day") === "day" && Number(booking.unit_price_snapshot) > 0
    ? Number(booking.unit_price_snapshot)
    : Number(unit?.price) || 0;
  return { hours, fee: Math.round(hours * daily * LATE_FEE_RATE) };
}

export function lateFeeText({ hours, fee }) {
  if (!hours) return "";
  const amount = fee ? `Rp ${fee.toLocaleString("id-ID")}` : "nominal dikonfirmasi admin";
  return `Denda keterlambatan ${hours} jam: ${amount}`;
}
