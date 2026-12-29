import { getOverdueBookings } from "@/lib/utils/format";
import { BOOKING_STATUS_GROUPS, getStatusGroupColor } from "@/lib/domain/status";

export function buildOpsSummary(bookings, theme = "dark") {
  return BOOKING_STATUS_GROUPS.map((group) => {
    const items = bookings.filter((b) => group.statuses.includes(b.booking_status));
    return {
      status: group.label,
      jumlah: items.length,
      nilai: items.reduce((sum, b) => sum + (Number(b.estimated_price) || 0), 0),
      color: getStatusGroupColor(group.label, theme),
    };
  });
}

export function buildFleetByCategory(categories, units) {
  return categories.map((c) => ({
    kategori: c.category_name,
    aktif: units.filter((u) => u.category_id === c.category_id && u.active).length,
    nonaktif: units.filter((u) => u.category_id === c.category_id && !u.active).length,
  }));
}

export function getBookingStats(bookings, units, now) {
  const overdueBookings = getOverdueBookings(bookings, now);
  const activeUnits = units.filter((u) => u.active).length;
  const pendingCount = bookings.filter((b) => b.booking_status === "Pending").length;
  const completedCount = bookings.filter((b) => b.booking_status === "Completed").length;
  const estRevenue = bookings
    .filter((b) => ["Confirmed", "Completed"].includes(b.booking_status))
    .reduce((sum, b) => sum + (Number(b.estimated_price) || 0), 0);

  return {
    activeUnits,
    pendingCount,
    completedCount,
    overdueBookings,
    overdueCount: overdueBookings.length,
    estRevenue,
  };
}

export function filterBookingsByStatus(bookings, bookingFilter, overdueBookings) {
  if (bookingFilter === "Semua") return bookings;
  if (bookingFilter === "Belum Dikembalikan") return overdueBookings.map((item) => item.booking);
  const activeStatusGroup = BOOKING_STATUS_GROUPS.find((g) => g.label === bookingFilter);
  return activeStatusGroup
    ? bookings.filter((b) => activeStatusGroup.statuses.includes(b.booking_status))
    : bookings;
}
