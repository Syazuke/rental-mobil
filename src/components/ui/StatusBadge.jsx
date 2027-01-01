import { getStatusBadgeClass, getStatusLabel } from "@/lib/domain/status";

export default function StatusBadge({ status, label, paymentStatus }) {
  const cls = getStatusBadgeClass(status, { paymentStatus });
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${cls}`}>
      {label || getStatusLabel(status)}
    </span>
  );
}
