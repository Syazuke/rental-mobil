export const AUTO_REFRESH_TABS = ["overview", "transactions", "bills"];
export const AUTO_REFRESH_INTERVAL_MS = 30000;

// Refresh otomatis hanya untuk halaman yang datanya berubah sendiri:
// dashboard, transaksi, dan tagihan. Halaman lain tidak ikut dimuat ulang
// supaya isian form dan modal yang sedang terbuka tidak terganggu.
export function shouldAutoRefresh(tab) {
  return AUTO_REFRESH_TABS.includes(tab);
}

export function canRefreshNow({ tab, hidden }) {
  return !hidden && shouldAutoRefresh(tab);
}

function dueTime(booking) {
  return Date.parse(
    `${booking.end_date}T${booking.end_time || "08:00"}:00+07:00`,
  );
}

export function nextClockDelay(
  bookings,
  nowMs = Date.now(),
  maxDelay = AUTO_REFRESH_INTERVAL_MS,
) {
  const list = Array.isArray(bookings) ? bookings : [];
  const wait = list.reduce((min, b) => {
    const left = b.booking_status === "Confirmed" ? dueTime(b) - nowMs : 0;
    return left > 0 ? Math.min(min, left) : min;
  }, maxDelay);
  return Math.max(0, Math.min(maxDelay, wait));
}
