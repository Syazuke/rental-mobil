export default function StatusBadge({ status, label }) {
  const styles = {
    available: { cls: "bg-emerald-50 text-emerald-700 border-emerald-200", label: "Tersedia" },
    rented: { cls: "bg-amber-50 text-amber-700 border-amber-200", label: "Disewa" },
    maintenance: { cls: "bg-slate-100 text-slate-700 border-slate-200", label: "Perawatan" },
    inactive: { cls: "bg-red-50 text-red-700 border-red-200", label: "Nonaktif" },
    Pending: { cls: "bg-amber-50 text-amber-700 border-amber-200", label: "Pending" },
    Confirmed: { cls: "bg-emerald-50 text-emerald-700 border-emerald-200", label: "Confirmed" },
    Rejected: { cls: "bg-red-50 text-red-700 border-red-200", label: "Rejected" },
    Cancelled: { cls: "bg-gray-100 text-gray-600 border-gray-200", label: "Cancelled" },
    Completed: { cls: "bg-brand-soft text-brand border-purple-200", label: "Completed" },
    overdue: { cls: "bg-red-50 text-red-700 border-red-200", label: "Terlambat" },
  };
  const s = styles[status] || { cls: "bg-gray-100 text-gray-600 border-gray-200", label: status };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${s.cls}`}>
      {label || s.label}
    </span>
  );
}
