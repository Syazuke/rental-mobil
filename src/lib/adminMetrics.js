import { getOverdueBookings } from "@/lib/format";
import { BOOKING_STATUS_GROUPS } from "@/lib/status";

export function buildOpsSummary(bookings) {
  return BOOKING_STATUS_GROUPS.map((group) => {
    const items = bookings.filter((b) => group.statuses.includes(b.booking_status));
    return {
      status: group.label,
      jumlah: items.length,
      nilai: items.reduce((sum, b) => sum + (Number(b.estimated_price) || 0), 0),
      color: group.color,
    };
  });
}

export function buildFleetByCategory(categories, units) {
  return categories.map((c) => ({
    kategori: c.category_name,
    tersedia: units.filter(
      (u) => u.category_id === c.category_id && u.active && u.availability_status === "available"
    ).length,
    sibuk: units.filter(
      (u) => u.category_id === c.category_id && (!u.active || u.availability_status !== "available")
    ).length,
  }));
}

export function getBookingStats(bookings, units, now) {
  const overdueBookings = getOverdueBookings(bookings, now);
  const availableUnits = units.filter((u) => u.active && u.availability_status === "available").length;
  const rentedUnits = units.filter((u) => u.availability_status === "rented").length;
  const pendingCount = bookings.filter((b) => b.booking_status === "Pending").length;
  const completedCount = bookings.filter((b) => b.booking_status === "Completed").length;
  const estRevenue = bookings
    .filter((b) => ["Confirmed", "Completed"].includes(b.booking_status))
    .reduce((sum, b) => sum + (Number(b.estimated_price) || 0), 0);
  const utilPct = units.length ? Math.round((rentedUnits / units.length) * 100) : 0;

  return {
    availableUnits,
    rentedUnits,
    pendingCount,
    completedCount,
    overdueBookings,
    overdueCount: overdueBookings.length,
    estRevenue,
    utilPct,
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
