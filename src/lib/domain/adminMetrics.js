import { getOverdueBookings } from "@/lib/utils/format";
import { BOOKING_STATUS_GROUPS, getStatusGroupColor } from "@/lib/domain/status";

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
