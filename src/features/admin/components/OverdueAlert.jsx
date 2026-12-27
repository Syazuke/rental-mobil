"use client";

import { BellRing, CheckCircle2, MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils/format";
import StatusBadge from "@/components/ui/StatusBadge";

export default function OverdueAlert({ overdueBookings, units, business, onMarkReturned }) {
  if (overdueBookings.length === 0) return null;

  return (
    <div className="mb-6 rounded-2xl border border-danger-border bg-danger-soft p-4 sm:p-5">
      <div className="flex items-start gap-3.5">
        <div className="w-11 h-11 rounded-2xl bg-red-500/20 text-danger-text flex items-center justify-center shrink-0">
          <BellRing className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-bold text-danger-strong">Notifikasi Keterlambatan Pengembalian</h2>
            <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-bold">{overdueBookings.length} unit terlambat</span>
          </div>
          <p className="text-xs text-danger-text mt-1">
            Customer berikut sudah melewati batas waktu sewa dan belum mengembalikan unit.
          </p>
          <div className="mt-3 space-y-2">
            {overdueBookings.map(({ booking: b, days }) => {
              const unit = units.find((x) => x.unit_id === b.unit_id);
              return (
                <div key={b.booking_id} className="bg-surface rounded-xl border border-danger-border p-3.5 flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-ink">{b.customer_name}</span>
                      <StatusBadge status="overdue" label={`Belum Dikembalikan (${days} hari)`} />
                    </div>
                    <div className="text-xs text-ink-muted mt-1.5">
                      {unit ? unit.unit_name : b.unit_id} &bull; {b.booking_id} &bull; Jatuh tempo {b.end_date}
                    </div>
                    <div className="text-xs text-ink-muted mt-0.5">{b.phone_number}</div>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <a
                      href={buildWhatsAppUrl(business.wa_number, business.business_name, b, unit ? unit.unit_name : b.unit_id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-lg bg-accent-soft text-accent-text border border-accent/30 text-xs font-bold inline-flex items-center gap-1.5 hover:opacity-90 transition"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> Hubungi
                    </a>
                    <button
                      onClick={() => onMarkReturned(b.booking_id, "Completed")}
                      className="px-3 py-2 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Tandai Dikembalikan
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
