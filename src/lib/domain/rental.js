export const isRunning = (b) => b.booking_status === "Confirmed" && Boolean(b.picked_up_at);

export function lateHours(b, now = new Date()) {
  if (!isRunning(b)) return 0;
  const due = new Date(`${b.end_date}T${b.end_time || "08:00"}:00+07:00`);
  return Math.max(0, Math.floor((now - due) / 3600000));
}

export function rowColor(b) {
  if (["Rejected", "Cancelled"].includes(b.booking_status)) return "opacity-50";
  if (b.booking_status === "Pending") return "bg-yellow-500/10";
  if (b.booking_status === "Completed") return b.payment_status === "Lunas" ? "bg-emerald-500/10" : "bg-red-500/10";
  if (isRunning(b)) return "bg-sky-500/10";
  return b.payment_status === "Belum Bayar" ? "bg-orange-500/10" : "bg-violet-500/10";
}

export function durationLabel(b) {
  const qty = Number(b.duration_value) || b.duration;
  if (b.duration_unit === "hour") return `${qty} jam`;
  if (b.duration_unit === "month") return `${qty} bulan`;
  if (b.duration_unit === "year") return `${qty} tahun`;
  if (Number(b.package_hours) === 12) return "12 jam";
  return `${qty} hari`;
}
