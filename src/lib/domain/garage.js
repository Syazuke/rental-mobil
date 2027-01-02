import { fitsFleet, toSlot } from "./capacity.js";
import { isPartnerHistory } from "./partner.js";

// Apakah mobil untuk pesanan ini benar-benar ada di garasi, dihitung per plat.
// Hanya untuk peringatan admin/owner; server tidak menolak apa pun karena ini.
const key = (plate) => String(plate || "").replace(/\s+/g, "").toUpperCase();
const isPartner = (b) => isPartnerHistory(b.history || []);

export function garageStatus(bookings, booking, unit, now = new Date()) {
  const own = (unit?.vehicles || []).filter((v) => v.ownership !== "Rekanan");
  const inShop = own.filter((v) => Number(v.maintenance));
  const healthy = own.filter((v) => !Number(v.maintenance));

  const stamp = now.toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" }).slice(0, 16);
  const target = toSlot(booking, stamp);
  const others = bookings
    .filter((b) => b.booking_id !== booking.booking_id && b.unit_id === booking.unit_id && b.booking_status === "Confirmed" && !isPartner(b))
    .map((b) => ({ ...toSlot(b, stamp), id: b.customer_name || b.booking_id }));
  const plates = healthy.map((v) => v.plate);
  const free = plates.filter((plate) => fitsFleet({ ...target, plate }, others, plates));

  const shopText = inShop.length ? `Di bengkel: ${inShop.map((v) => v.plate).join(", ")}.` : "";
  let warning = "";
  if (own.length === 0) warning = "Tidak ada di garasi: model ini belum punya plat terdaftar.";
  else if (booking.plate_number && inShop.some((v) => key(v.plate) === key(booking.plate_number))) warning = `Plat ${booking.plate_number} sedang di bengkel.`;
  else if (healthy.length === 0) warning = `Tidak ada di garasi. ${shopText}`;
  else if (!fitsFleet(target, others, plates)) warning = `Tidak ada di garasi: dipakai ${others.filter((o) => o.start < target.end && target.start < o.end).map((o) => o.id).join(", ")}. ${shopText}`.trim();

  return { warning, free, note: warning ? "" : shopText };
}

// Pesanan yang masih perlu mobil: belum diserahkan dan bukan rekanan.
export function garageWarning(bookings, booking, unit) {
  if (!["Pending", "Confirmed"].includes(booking.booking_status) || booking.picked_up_at || isPartner(booking)) return "";
  return garageStatus(bookings, booking, unit).warning;
}
