import { lateFee, lateFeeText } from "../domain/lateFee.js";
import { findFleetConflict } from "@/lib/domain/guards";
import { isPartnerHistory } from "@/lib/domain/partner";
import { getServiceLabel } from "@/lib/data/services";
import {
  formatTarif,
  priceLabel as pricingPriceLabel,
  unitPriceFor,
} from "../domain/pricing.js";
import { durationLabel } from "../domain/rental.js";
import { normalizeWhatsAppNumber } from "./whatsapp.js";

const MS_PER_HOUR = 1000 * 60 * 60;
const MS_PER_DAY = MS_PER_HOUR * 24;
const JAKARTA_TZ = "Asia/Jakarta";
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const DATETIME_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

function pad2(num) {
  return String(num).padStart(2, "0");
}

function datePartsInJakarta(date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: JAKARTA_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return {
    year: map.year,
    month: map.month,
    day: map.day,
    hour: map.hour === "24" ? "00" : map.hour,
    minute: map.minute,
  };
}

function parseDateUTC(value) {
  const m = DATE_PATTERN.exec(String(value || ""));
  if (!m) return null;
  const [, y, mo, d] = m.map(Number);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== mo - 1 ||
    dt.getUTCDate() !== d
  ) {
    return null;
  }
  return dt.getTime();
}

function parseDateTimeUTC(value) {
  const m = DATETIME_PATTERN.exec(String(value || ""));
  if (!m) return null;
  const [, y, mo, d, h, min] = m.map(Number);
  if (h > 23 || min > 59) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d, h, min));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== mo - 1 ||
    dt.getUTCDate() !== d ||
    dt.getUTCHours() !== h ||
    dt.getUTCMinutes() !== min
  ) {
    return null;
  }
  return dt.getTime();
}

export function isValidDateStr(value) {
  return parseDateUTC(value) !== null;
}

export function isValidDateTimeStr(value) {
  return parseDateTimeUTC(value) !== null;
}

export function formatRupiah(value) {
  const num = Number(value) || 0;
  return "Rp " + num.toLocaleString("id-ID");
}

export function priceLabel(price, period = "24 jam") {
  return pricingPriceLabel(price, period);
}

export { formatTarif };

export function calcDays(start, end) {
  if (!start || !end) return 1;
  const sUtc = parseDateUTC(start);
  const eUtc = parseDateUTC(end);
  if (sUtc !== null && eUtc !== null) {
    const diff = Math.round((eUtc - sUtc) / MS_PER_DAY);
    return diff >= 1 ? diff : 1;
  }
  const s = new Date(start);
  const e = new Date(end);
  const diff = Math.ceil((e - s) / MS_PER_DAY);
  return diff >= 1 ? diff : 1;
}

export const TOLERANCE_HOURS = 6;

export function billedDays(startDate, startTime, endDate, endTime) {
  const hours =
    (Date.parse(`${endDate}T${endTime}:00Z`) -
      Date.parse(`${startDate}T${startTime}:00Z`)) /
    MS_PER_HOUR;
  if (!(hours > 0)) return 1;
  return Math.max(
    1,
    Math.floor(hours / 24) + (hours % 24 >= TOLERANCE_HOURS ? 1 : 0),
  );
}

export function calcHours(startDt, endDt) {
  const sUtc = parseDateTimeUTC(startDt);
  const eUtc = parseDateTimeUTC(endDt);
  if (sUtc === null || eUtc === null || eUtc <= sUtc) return 0;
  return Math.ceil((eUtc - sUtc) / MS_PER_HOUR);
}

export function addDaysISO(dateStr, days) {
  const base = parseDateUTC(dateStr);
  if (base === null) return "";
  const dt = new Date(base + (Number(days) || 0) * MS_PER_DAY);
  return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`;
}

export function addHoursDateTime(dtStr, hours) {
  const base = parseDateTimeUTC(dtStr);
  if (base === null) return "";
  const dt = new Date(base + (Number(hours) || 0) * MS_PER_HOUR);
  return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}T${pad2(dt.getUTCHours())}:${pad2(dt.getUTCMinutes())}`;
}

export function addMonthsISO(dateStr, months) {
  if (parseDateUTC(dateStr) === null) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  const total = y * 12 + (m - 1) + (Number(months) || 0);
  const year = Math.floor(total / 12);
  const monthIndex = ((total % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  return `${year}-${pad2(monthIndex + 1)}-${pad2(Math.min(d, lastDay))}`;
}

export function addYearsISO(dateStr, years) {
  return addMonthsISO(dateStr, (Number(years) || 0) * 12);
}

// Jumlah bulan/tahun penuh dengan pembulatan tanggal akhir bulan (31 Jan + 1 bulan = 28/29 Feb).
export function calendarMonthsBetween(startDate, endDate) {
  if (parseDateUTC(startDate) === null || parseDateUTC(endDate) === null || endDate <= startDate) return 0;
  const [sy, sm] = startDate.split("-").map(Number);
  const [ey, em] = endDate.split("-").map(Number);
  let months = (ey - sy) * 12 + (em - sm);
  if (months > 0 && addMonthsISO(startDate, months) > endDate) months -= 1;
  return Math.max(0, months);
}

export function calendarYearsBetween(startDate, endDate) {
  if (parseDateUTC(startDate) === null || parseDateUTC(endDate) === null || endDate <= startDate) return 0;
  const sy = Number(startDate.slice(0, 4));
  const ey = Number(endDate.slice(0, 4));
  let years = ey - sy;
  if (years > 0 && addYearsISO(startDate, years) > endDate) years -= 1;
  return Math.max(0, years);
}

export function formatDateTimeDisplay(dtStr) {
  return String(dtStr || "").replace("T", " ");
}

export function todayISO(offsetDays = 0) {
  const { year, month, day } = datePartsInJakarta(new Date());
  const base = `${year}-${month}-${day}`;
  return offsetDays ? addDaysISO(base, offsetDays) : base;
}

export function nowDateTimeLocal(offsetHours = 0) {
  const { year, month, day, hour, minute } = datePartsInJakarta(new Date());
  const base = `${year}-${month}-${day}T${hour}:${minute}`;
  return offsetHours ? addHoursDateTime(base, offsetHours) : base;
}

export function buildWhatsAppUrl(waNumber, businessName, booking, unitName) {
  const cleanNumber = normalizeWhatsAppNumber(waNumber);
  if (!cleanNumber) return "#";
  const isHourly = booking.duration_unit === "hour";
  const periodLine = isHourly
    ? `Jadwal: ${formatDateTimeDisplay(booking.start_datetime)} s/d ${formatDateTimeDisplay(booking.end_datetime)}`
    : `Tanggal: ${booking.start_date} s/d ${booking.end_date}`;
  const timeLine =
    !isHourly && booking.start_time && booking.end_time
      ? `Jam: ${booking.start_time} - ${booking.end_time} WIB`
      : "";
  const durationLine = `Durasi: ${durationLabel(booking)}`;
  const addon = booking.service_addon || "none";
  const driverLine =
    addon === "driver"
      ? `- Supir: ${Number(booking.driver_fee) > 0 ? formatRupiah(booking.driver_fee) : "Hubungi kami"}`
      : "- Supir: Tidak dipilih";
  const lines = [
    `Halo ${businessName}, saya baru saja mengirim permintaan pemesanan:`,
    "",
    `Kode Booking: ${booking.booking_id}`,
    `Nama: ${booking.customer_name}`,
    `No. WA: ${booking.phone_number}`,
    `Unit: ${unitName}`,
    booking.service_package
      ? `Layanan: ${getServiceLabel(booking.service_package)}`
      : "",
    periodLine,
    timeLine,
    durationLine,
    `Lokasi: ${booking.pickup_location || "-"}`,
    "Rincian Estimasi Biaya:",
    `- Sewa: ${Number(booking.rental_fee) > 0 ? formatRupiah(booking.rental_fee) : "Hubungi kami"}`,
    `- Antar-jemput: ${addon === "delivery" ? formatTarif(booking.delivery_fee) : "Tidak dipilih"}`,
    driverLine,
    `Estimasi Total: ${Number(booking.estimated_price) > 0 ? formatRupiah(booking.estimated_price) : "Hubungi kami"}`,
    Number(booking.deposit_fee) > 0
      ? `Deposit jaminan (di luar total, dikembalikan): ${formatRupiah(booking.deposit_fee)}`
      : "",
    `Status: Menunggu Konfirmasi`,
    "Ketersediaan unit dan jadwal akan dikonfirmasi admin melalui WhatsApp sebelum saya melakukan pembayaran.",
    booking.notes ? `Catatan: ${booking.notes}` : "",
  ].filter(Boolean);

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function buildCustomerWhatsAppUrl(businessName, booking, unitName, unit, now = new Date()) {
  let number = String(booking.phone_number || "").replace(/[^0-9]/g, "");
  if (number.startsWith("0")) number = "62" + number.slice(1);
  else if (number.startsWith("8")) number = "62" + number;

  const overdue = getOverdueDays(booking, now) > 0;
  const penalty = lateFee(booking, unit, now);
  const message = penalty.hours
    ? `Halo ${booking.customer_name}, kami dari ${businessName}. Sewa ${unitName} (kode booking ${booking.booking_id}) jatuh tempo pada ${booking.end_date} ${booking.end_time || ""} WIB dan sudah terlambat ${formatLate(booking, now)}. ${lateFeeText(penalty)} (toleransi 1 jam, lalu 10% tarif harian per jam). Denda bertambah selama unit belum kembali. Mohon segera kembalikan unit. Terima kasih.`
    : overdue
    ? `Halo ${booking.customer_name}, kami dari ${businessName}. Masa sewa ${unitName} (kode booking ${booking.booking_id}) sudah jatuh tempo pada ${booking.end_date}. Mohon konfirmasi pengembalian unit. Terima kasih.`
    : `Halo ${booking.customer_name}, kami dari ${businessName}. Kami ingin mengonfirmasi pemesanan ${unitName} (kode booking ${booking.booking_id}) tanggal ${booking.start_date} s/d ${booking.end_date}. Terima kasih.`;

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function parseLocalDate(dateStr, endOfDay = false) {
  if (!dateStr) return null;
  const [y, m, d] = String(dateStr).split("-").map(Number);
  if (!y || !m || !d) return null;
  return endOfDay
    ? new Date(y, m - 1, d, 23, 59, 59, 999)
    : new Date(y, m - 1, d);
}

export function getDueTime(booking) {
  return Date.parse(
    `${booking.end_date}T${booking.end_time || "08:00"}:00+07:00`,
  );
}

export function getOverdueDays(booking, now = new Date()) {
  if (!booking || booking.booking_status !== "Confirmed") return 0;
  const late = now.getTime() - getDueTime(booking);
  return late >= 0 ? Math.max(1, Math.ceil(late / MS_PER_DAY)) : 0;
}

export function formatLate(booking, now = new Date()) {
  const minutes = Math.max(
    0,
    Math.floor((now.getTime() - getDueTime(booking)) / 60000),
  );
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  if (minutes < 1) return "0 menit";
  if (days) return hours ? `${days} hari ${hours} jam` : `${days} hari`;
  if (hours) return `${hours} jam ${minutes % 60} menit`;
  return `${minutes} menit`;
}

export function getOverdueBookings(bookings, now = new Date()) {
  return (bookings || [])
    .map((booking) => ({ booking, days: getOverdueDays(booking, now) }))
    .filter((item) => item.days > 0)
    .sort((a, b) => getDueTime(a.booking) - getDueTime(b.booking));
}

export function isPartnerBooking(booking) {
  return isPartnerHistory(booking.history || []);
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
      !findFleetConflict(bookings, { ...booking, unit_id: u.unit_id }, u),
  );
  const score = (u) =>
    (u.category_id === wanted.category_id ? 0 : 2) +
    (u.transmission === wanted.transmission ? 0 : 1);
  return free
    .sort(
      (a, b) =>
        score(a) - score(b) ||
        Math.abs(a.price - wanted.price) - Math.abs(b.price - wanted.price),
    )
    .slice(0, 3);
}

export function buildOfferWhatsAppUrl(
  businessName,
  booking,
  wantedName,
  offer,
  offerTotal = null,
) {
  const isHourly = booking.duration_unit === "hour";
  const qty = Number(booking.duration_value) || Number(booking.duration) || 1;
  const rate = unitPriceFor(offer, booking.duration_unit);
  const total = offerTotal ?? (rate > 0 ? rate * qty : 0);
  const period = isHourly
    ? `${booking.start_datetime || booking.start_date} s/d ${booking.end_datetime || booking.end_date}`
    : `${booking.start_date} s/d ${booking.end_date}`;
  const message = `Halo ${booking.customer_name}, kami dari ${businessName}. Terima kasih sudah memesan ${wantedName} untuk ${period}. Kami menawarkan unit pengganti ${offer.unit_name} (${offer.transmission || "-"}, ${offer.seats || "-"} kursi) dengan estimasi ${total > 0 ? formatRupiah(total) : "Hubungi kami"}. Ketersediaan unit dikonfirmasi admin sebelum pembayaran. Apakah berkenan?`;
  return (
    buildCustomerWhatsAppUrl(businessName, booking, wantedName).split("?")[0] +
    `?text=${encodeURIComponent(message)}`
  );
}
