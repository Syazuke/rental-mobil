// Apakah mobil untuk pesanan ini benar-benar ada di garasi, dihitung per plat.
// Hanya untuk peringatan admin/owner; server tidak menolak apa pun karena ini.
const key = (plate) => String(plate || "").replace(/\s+/g, "").toUpperCase();
const isPartner = (b) => (b.history || []).some((h) => h.partner || h.unit_source === "partner");

export function garageStatus(bookings, booking, unit, now = new Date()) {
  const own = (unit?.vehicles || []).filter((v) => v.ownership !== "Rekanan");
  const inShop = own.filter((v) => Number(v.maintenance));
  const healthy = own.filter((v) => !Number(v.maintenance));

  const stamp = now.toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" }).slice(0, 16);
  const start = `${booking.start_date} ${booking.start_time || "00:00"}`;
  const end = `${booking.end_date} ${booking.end_time || "23:59"}`;
  const others = bookings.filter((b) => {
    if (b.booking_id === booking.booking_id || b.unit_id !== booking.unit_id) return false;
    if (b.booking_status !== "Confirmed" || isPartner(b)) return false;
    let until = `${b.end_date} ${b.end_time || "23:59"}`;
    if (b.picked_up_at && until < stamp) until = stamp;
    return `${b.start_date} ${b.start_time || "00:00"}` < end && start < until;
  });
  const taken = new Set(others.map((b) => key(b.plate_number)).filter(Boolean));
  const free = others.length >= healthy.length ? [] : healthy.filter((v) => !taken.has(key(v.plate))).map((v) => v.plate);

  const shopText = inShop.length ? `Di bengkel: ${inShop.map((v) => v.plate).join(", ")}.` : "";
  let warning = "";
  if (own.length === 0) warning = "Tidak ada di garasi: model ini belum punya plat terdaftar.";
  else if (booking.plate_number && inShop.some((v) => key(v.plate) === key(booking.plate_number))) warning = `Plat ${booking.plate_number} sedang di bengkel.`;
  else if (healthy.length === 0) warning = `Tidak ada di garasi. ${shopText}`;
  else if (others.length >= healthy.length) warning = `Tidak ada di garasi: dipakai ${others.map((b) => b.booking_id).join(", ")}. ${shopText}`.trim();

  return { warning, free, note: warning ? "" : shopText };
}

// Pesanan yang masih perlu mobil: belum diserahkan dan bukan rekanan.
export function garageWarning(bookings, booking, unit) {
  if (!["Pending", "Confirmed"].includes(booking.booking_status) || booking.picked_up_at || isPartner(booking)) return "";
  return garageStatus(bookings, booking, unit).warning;
}
