import { getStatusLabel } from "@/lib/status";

const GOLD = "bg-brand-soft text-brand border-brand/30";
const TEAL = "bg-accent-soft text-accent border-accent/30";
const RED = "bg-red-500/10 text-red-400 border-red-500/30";
const NEUTRAL = "bg-elevated text-zinc-300 border-white/10";

export default function StatusBadge({ status, label }) {
  const styles = {
    available: TEAL,
    rented: GOLD,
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
  const cls = styles[status] || NEUTRAL;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${cls}`}>
      {label || getStatusLabel(status)}
    </span>
  );
}
