export const CHART_COLORS = {
  gold: "#D4AF37",
  teal: "#14B8A6",
  tealDark: "#0F766E",
  red: "#EF4444",
};

const STATUS_LABELS = {
  active: "Aktif",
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
  { label: "Menunggu Konfirmasi", statuses: ["Pending"], color: CHART_COLORS.gold },
  { label: "Dikonfirmasi", statuses: ["Confirmed"], color: CHART_COLORS.teal },
  { label: "Dikembalikan", statuses: ["Completed"], color: CHART_COLORS.tealDark },
  { label: "Dibatalkan", statuses: ["Rejected", "Cancelled"], color: CHART_COLORS.red },
];

export function getStatusGroupColor(label, theme) {
  if (theme === "light") {
    if (label === "Menunggu Konfirmasi") return "#d4af37";
    if (label === "Dikonfirmasi") return "#111114";
    if (label === "Dikembalikan") return "#52525b";
    return "#dc2626";
  }
  const group = BOOKING_STATUS_GROUPS.find((g) => g.label === label);
  return group ? group.color : CHART_COLORS.gold;
}
