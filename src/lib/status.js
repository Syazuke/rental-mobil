const STATUS_LABELS = {
  available: "Tersedia",
  rented: "Disewa",
  maintenance: "Perawatan",
  inactive: "Nonaktif",
  Pending: "Menunggu Konfirmasi",
  Confirmed: "Dikonfirmasi",
  Rejected: "Dibatalkan",
  Cancelled: "Dibatalkan",
  Completed: "Dikembalikan",
  overdue: "Belum Dikembalikan",
  unpaid: "Belum Bayar",
  Unpaid: "Belum Bayar",
  paid: "Sudah Bayar",
  Paid: "Sudah Bayar",
  picked_up: "Diambil",
  PickedUp: "Diambil",
  booked: "Dibooking",
  Booked: "Dibooking",
  returned: "Dikembalikan",
  Returned: "Dikembalikan",
};

export function getStatusLabel(status) {
  return STATUS_LABELS[status] ?? status ?? "-";
}

export const BOOKING_STATUS_GROUPS = [
  { label: "Menunggu Konfirmasi", statuses: ["Pending"], color: "#D4AF37" },
  { label: "Dikonfirmasi", statuses: ["Confirmed"], color: "#14B8A6" },
  { label: "Dikembalikan", statuses: ["Completed"], color: "#0F766E" },
  { label: "Dibatalkan", statuses: ["Rejected", "Cancelled"], color: "#EF4444" },
];
