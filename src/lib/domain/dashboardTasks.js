import { isRunning } from "./rental.js";

export const PARTNER_CARS_EMPTY =
  "Belum ada data mobil di rekan. Menunggu data dari Orang 2.";

function byDate(field) {
  return (a, b) =>
    String(a[field] || "").localeCompare(String(b[field] || "")) ||
    String(a.booking_id || "").localeCompare(String(b.booking_id || ""));
}

function localToday() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
}

// Tugas dashboard hari ini: antar, kembali, telat, dan tagih.
// Semua daftar berasal dari booking yang sudah ada; tidak ada data karangan.
export function buildTodayTasks({
  bookings = [],
  units = [],
  overdueBookings = [],
  today,
} = {}) {
  const day = today || localToday();
  const list = Array.isArray(bookings) ? bookings : [];
  const lateItems = (Array.isArray(overdueBookings) ? overdueBookings : [])
    .map((item) =>
      item && item.booking ? item : item ? { booking: item, days: 1 } : null,
    )
    .filter((item) => item && item.booking);
  const lateIds = new Set(lateItems.map((item) => item.booking.booking_id));
  const unitList = Array.isArray(units) ? units : [];
  void unitList;

  const antar = list
    .filter(
      (b) =>
        b.booking_status === "Confirmed" &&
        !b.picked_up_at &&
        b.start_date &&
        b.start_date <= day &&
        !lateIds.has(b.booking_id),
    )
    .sort(byDate("start_date"));

  const kembali = list
    .filter(
      (b) =>
        isRunning(b) &&
        b.end_date === day &&
        !lateIds.has(b.booking_id),
    )
    .sort(byDate("end_date"));

  const telat = lateItems.sort((a, b) =>
    String(a.booking.end_date || "").localeCompare(
      String(b.booking.end_date || ""),
    ) || String(a.booking.booking_id || "").localeCompare(String(b.booking.booking_id || "")),
  );

  const tagih = list
    .filter(
      (b) =>
        ["Confirmed", "Completed"].includes(b.booking_status) &&
        Number(b.due) > 0,
    )
    .sort((a, b) => Number(b.due) - Number(a.due));

  return {
    today: day,
    antar,
    kembali,
    telat,
    tagih,
    counts: {
      antar: antar.length,
      kembali: kembali.length,
      telat: telat.length,
      tagih: tagih.length,
    },
  };
}

// Tempat "Mobil di rekan" menunggu data dari Orang 2. Bila belum ada data,
// slot mengembalikan daftar kosong dan pesan, tanpa angka atau unit contoh.
export function buildPartnerCarsSlot(items) {
  const list = Array.isArray(items) ? items.filter(Boolean) : [];
  return {
    ready: list.length > 0,
    items: list,
    emptyMessage: PARTNER_CARS_EMPTY,
  };
}
