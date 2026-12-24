import { getStatusLabel } from "@/lib/status";

export default function StatusBadge({ status, label }) {
  const styles = {
    available: "bg-emerald-50 text-emerald-700 border-emerald-200",
    rented: "bg-amber-50 text-amber-700 border-amber-200",
    maintenance: "bg-slate-100 text-slate-700 border-slate-200",
    inactive: "bg-red-50 text-red-700 border-red-200",
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    Confirmed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Rejected: "bg-red-50 text-red-700 border-red-200",
    Cancelled: "bg-gray-100 text-gray-600 border-gray-200",
    Completed: "bg-brand-soft text-brand border-purple-200",
    overdue: "bg-red-50 text-red-700 border-red-200",
    unpaid: "bg-amber-50 text-amber-700 border-amber-200",
    paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
    picked_up: "bg-sky-50 text-sky-700 border-sky-200",
    booked: "bg-indigo-50 text-indigo-700 border-indigo-200",
    returned: "bg-brand-soft text-brand border-purple-200",
    "Belum Bayar": "bg-amber-50 text-amber-700 border-amber-200",
    "Sudah Bayar": "bg-emerald-50 text-emerald-700 border-emerald-200",
    Diambil: "bg-sky-50 text-sky-700 border-sky-200",
    Dibooking: "bg-indigo-50 text-indigo-700 border-indigo-200",
    "Belum Dikembalikan": "bg-red-50 text-red-700 border-red-200",
    Dikembalikan: "bg-brand-soft text-brand border-purple-200",
  };
  const cls = styles[status] || "bg-gray-100 text-gray-600 border-gray-200";
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${cls}`}>
      {label || getStatusLabel(status)}
    </span>
  );
}
