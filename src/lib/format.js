import { getServiceLabel } from "@/lib/services";

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function formatRupiah(value) {
  const num = Number(value) || 0;
  return "Rp " + num.toLocaleString("id-ID");
}

export function priceLabel(price) {
  return Number(price) > 0 ? `± ${formatRupiah(price)}/hari` : "Tanya harga";
}

export function calcDays(start, end) {
  if (!start || !end) return 1;
  const s = new Date(start);
  const e = new Date(end);
  const diff = Math.ceil((e - s) / MS_PER_DAY);
  return diff >= 1 ? diff : 1;
}

export function todayISO(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split("T")[0];
}

export function buildWhatsAppUrl(waNumber, businessName, booking, unitName) {
  const cleanNumber = String(waNumber || "6281234567890").replace(/[^0-9]/g, "");
  const lines = [
    `Halo ${businessName}, saya ingin konfirmasi pemesanan:`,
    "",
    `Kode Booking: ${booking.booking_id}`,
    `Nama: ${booking.customer_name}`,
    `No. WA: ${booking.phone_number}`,
    `Unit: ${unitName}`,
    booking.service_package ? `Layanan: ${getServiceLabel(booking.service_package)}` : "",
    `Tanggal: ${booking.start_date} s/d ${booking.end_date}`,
    `Durasi: ${booking.duration} hari`,
    `Lokasi: ${booking.pickup_location || "-"}`,
    `Estimasi Biaya: ${booking.estimated_price > 0 ? formatRupiah(booking.estimated_price) : "Mohon diinfokan"}`,
    booking.notes ? `Catatan: ${booking.notes}` : "",
  ].filter(Boolean);

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function buildCustomerWhatsAppUrl(businessName, booking, unitName) {
  let number = String(booking.phone_number || "").replace(/[^0-9]/g, "");
  if (number.startsWith("0")) number = "62" + number.slice(1);
  else if (number.startsWith("8")) number = "62" + number;

  const overdue = getOverdueDays(booking) > 0;
  const message = overdue
    ? `Halo ${booking.customer_name}, kami dari ${businessName}. Masa sewa ${unitName} (kode booking ${booking.booking_id}) sudah jatuh tempo pada ${booking.end_date}. Mohon konfirmasi pengembalian unit. Terima kasih.`
    : `Halo ${booking.customer_name}, kami dari ${businessName}. Kami ingin mengonfirmasi pemesanan ${unitName} (kode booking ${booking.booking_id}) tanggal ${booking.start_date} s/d ${booking.end_date}. Terima kasih.`;

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function parseLocalDate(dateStr, endOfDay = false) {
  if (!dateStr) return null;
  const [y, m, d] = String(dateStr).split("-").map(Number);
  if (!y || !m || !d) return null;
  return endOfDay ? new Date(y, m - 1, d, 23, 59, 59, 999) : new Date(y, m - 1, d);
}

export function getOverdueDays(booking, now = new Date()) {
  if (!booking || booking.booking_status !== "Confirmed") return 0;
  const deadline = parseLocalDate(booking.end_date, true);
  if (!deadline || now.getTime() <= deadline.getTime()) return 0;
  const endDay = parseLocalDate(booking.end_date);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(1, Math.round((today - endDay) / MS_PER_DAY));
}

export function getOverdueBookings(bookings, now = new Date()) {
  return (bookings || [])
    .map((booking) => ({ booking, days: getOverdueDays(booking, now) }))
    .filter((item) => item.days > 0)
    .sort((a, b) => b.days - a.days);
}

export function isPartnerBooking(booking) {
  return (booking.history || []).some((h) => h.partner);
}

export function hasBookingConflict(bookings, unitId, startDate, endDate, excludeId = null) {
  const s1 = new Date(startDate).getTime();
  const e1 = new Date(endDate).getTime();
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  return bookings.find((b) => {
    if (excludeId && b.booking_id === excludeId) return false;
    if (b.unit_id !== unitId) return false;
    if (b.booking_status !== "Confirmed" || isPartnerBooking(b)) return false;
    const s2 = new Date(b.start_date).getTime();
    const e2 = new Date(b.end_date < today ? today : b.end_date).getTime();
    return s1 <= e2 && e1 >= s2;
  });
}

export function findSimilarUnits(units, bookings, booking) {
  const wanted = units.find((u) => u.unit_id === booking.unit_id);
  if (!wanted) return [];
  const free = units.filter(
    (u) =>
      u.unit_id !== wanted.unit_id &&
      u.active &&
      u.availability_status !== "maintenance" &&
      u.seats >= wanted.seats &&
      !hasBookingConflict(bookings, u.unit_id, booking.start_date, booking.end_date, booking.booking_id)
  );
  const score = (u) => (u.category_id === wanted.category_id ? 0 : 2) + (u.transmission === wanted.transmission ? 0 : 1);
  return free
    .sort((a, b) => score(a) - score(b) || Math.abs(a.price - wanted.price) - Math.abs(b.price - wanted.price))
    .slice(0, 3);
}

export function buildOfferWhatsAppUrl(businessName, booking, wantedName, offer) {
  const total = offer.price * booking.duration + (booking.addon_fee || 0);
  const message = `Halo ${booking.customer_name}, kami dari ${businessName}. Terima kasih sudah memesan ${wantedName} untuk tanggal ${booking.start_date} s/d ${booking.end_date}. Untuk tanggal tersebut kami menawarkan ${offer.unit_name} (${offer.transmission}, ${offer.seats} kursi) dengan estimasi ${formatRupiah(total)}. Apakah berkenan?`;
  return buildCustomerWhatsAppUrl(businessName, booking, wantedName).split("?")[0] + `?text=${encodeURIComponent(message)}`;
}
