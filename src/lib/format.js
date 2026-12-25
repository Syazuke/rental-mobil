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

export function hasBookingConflict(bookings, unitId, startDate, endDate, excludeId = null) {
  const s1 = new Date(startDate).getTime();
  const e1 = new Date(endDate).getTime();
  return bookings.find((b) => {
    if (excludeId && b.booking_id === excludeId) return false;
    if (b.unit_id !== unitId) return false;
    if (b.booking_status !== "Confirmed") return false;
    const s2 = new Date(b.start_date).getTime();
    const e2 = new Date(b.end_date).getTime();
    return s1 <= e2 && e1 >= s2;
  });
}
