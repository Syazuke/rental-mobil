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
  { label: "Menunggu Konfirmasi", statuses: ["Pending"], color: "#FF9E0C" },
  { label: "Dikonfirmasi", statuses: ["Confirmed"], color: "#10B981" },
  { label: "Dikembalikan", statuses: ["Completed"], color: "#5937E0" },
  { label: "Dibatalkan", statuses: ["Rejected", "Cancelled"], color: "#EF4444" },
];
