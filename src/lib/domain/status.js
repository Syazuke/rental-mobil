export const CHART_COLORS = {
  gold: "#F2BA05",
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

// Satu-satunya sumber aturan warna status.
// netral : menunggu / dikonfirmasi / berjalan
// sukses : selesai / lunas / unit aman
// bahaya : telat / selesai tapi belum lunas / rusak belum diperbaiki
// redup  : batal / ditolak
export const STATUS_TONES = {
  neutral: {
    className: "bg-surface text-ink border-line-strong",
  },
  success: {
    className: "bg-success-soft text-success-text border-success-border",
  },
  danger: {
    className: "bg-danger-soft text-danger-text border-danger-border",
  },
  muted: {
    className: "bg-elevated text-ink-muted border-line",
  },
};

const STATUS_TONE_MAP = {
  // netral
  pending: "neutral",
  confirmed: "neutral",
  picked_up: "neutral",
  pickedup: "neutral",
  diambil: "neutral",
  booked: "neutral",
  dibooking: "neutral",
  rekanan: "neutral",
  unpaid: "neutral",
  "belum bayar": "neutral",
  dp: "neutral",
  // sukses
  completed: "success",
  returned: "success",
  dikembalikan: "success",
  selesai: "success",
  paid: "success",
  lunas: "success",
  "sudah bayar": "success",
  active: "success",
  available: "success",
  tersedia: "success",
  aman: "success",
  "sudah diperbaiki": "success",
  repaired: "success",
  // bahaya
  overdue: "danger",
  "belum dikembalikan": "danger",
  terlambat: "danger",
  late: "danger",
  maintenance: "danger",
  perawatan: "danger",
  rusak: "danger",
  "belum diperbaiki": "danger",
  unrepaired: "danger",
  // redup
  rejected: "muted",
  cancelled: "muted",
  dibatalkan: "muted",
  batal: "muted",
  inactive: "muted",
  nonaktif: "muted",
  "uang ditahan": "muted",
};

const COMPLETED_STATUSES = new Set([
  "completed",
  "returned",
  "dikembalikan",
  "selesai",
]);

const UNPAID_PAYMENT_STATUSES = new Set([
  "unpaid",
  "belum bayar",
  "belum lunas",
  "dp",
]);

function normalizeStatus(value) {
  return String(value ?? "").trim().toLowerCase();
}

export function isPaymentUnpaid(paymentStatus) {
  return UNPAID_PAYMENT_STATUSES.has(normalizeStatus(paymentStatus));
}

export function getStatusTone(status, options = {}) {
  const { paymentStatus, unpaid } = options;
  const key = normalizeStatus(status);
  if (
    COMPLETED_STATUSES.has(key) &&
    (unpaid === true || isPaymentUnpaid(paymentStatus))
  ) {
    return "danger";
  }
  return STATUS_TONE_MAP[key] ?? "neutral";
}

export function getStatusToneClass(tone) {
  return (STATUS_TONES[tone] ?? STATUS_TONES.neutral).className;
}

export function getStatusBadgeClass(status, options = {}) {
  return getStatusToneClass(getStatusTone(status, options));
}

export function getRepairTone(repaired) {
  return repaired ? "success" : "danger";
}

export const BOOKING_STATUS_GROUPS = [
  { label: "Menunggu Konfirmasi", statuses: ["Pending"], color: CHART_COLORS.gold },
  { label: "Dikonfirmasi", statuses: ["Confirmed"], color: CHART_COLORS.teal },
  { label: "Dikembalikan", statuses: ["Completed"], color: CHART_COLORS.tealDark },
  { label: "Dibatalkan", statuses: ["Rejected", "Cancelled"], color: CHART_COLORS.red },
];

export function getStatusGroupColor(label, theme) {
  if (theme === "light") {
    if (label === "Menunggu Konfirmasi") return "#f2ba05";
    if (label === "Dikonfirmasi") return "#111114";
    if (label === "Dikembalikan") return "#52525b";
    return "#dc2626";
  }
  const group = BOOKING_STATUS_GROUPS.find((g) => g.label === label);
  return group ? group.color : CHART_COLORS.gold;
}
