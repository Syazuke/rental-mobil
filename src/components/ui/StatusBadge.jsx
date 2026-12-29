import { getStatusLabel } from "@/lib/domain/status";

const GOLD = "bg-brand-soft text-brand-text border-brand/40";
const TEAL = "bg-accent-soft text-accent-text border-accent/30";
const RED = "bg-danger-soft text-danger-text border-danger-border";
const NEUTRAL = "bg-elevated text-ink-secondary border-line";

const STATUS_STYLES = {
  active: TEAL,
  rekanan: GOLD,
  maintenance: NEUTRAL,
  inactive: RED,
  Pending: GOLD,
  Confirmed: TEAL,
  Rejected: RED,
  Cancelled: NEUTRAL,
  Completed: TEAL,
  overdue: RED,
  unpaid: GOLD,
  paid: TEAL,
  picked_up: TEAL,
  booked: GOLD,
  returned: TEAL,
  "Belum Bayar": GOLD,
  "Sudah Bayar": TEAL,
  Diambil: TEAL,
  Dibooking: GOLD,
  "Belum Dikembalikan": RED,
  Dikembalikan: TEAL,
};

export default function StatusBadge({ status, label }) {
  const cls = STATUS_STYLES[status] || NEUTRAL;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${cls}`}>
      {label || getStatusLabel(status)}
    </span>
  );
}
