"use client";

import { useState } from "react";
import { formatLate } from "@/lib/utils/format";
import { lateFee, lateFeeText } from "@/lib/domain/lateFee";
import { BellRing, CheckCircle2, ChevronDown, MessageCircle, UserRound } from "lucide-react";
import NamaNik from "./NamaNik";

const waLink = (number, message) => {
  const digits = String(number || "").replace(/[^0-9]/g, "").replace(/^0/, "62");
  return digits.length >= 10 ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : null;
};

const BUTTON = "px-3 py-2 rounded-lg text-sm font-bold inline-flex items-center gap-1.5 transition";

function WaButton({ href, icon: Icon, label, missing, className }) {
  if (!href) return <span title={missing} className={`${BUTTON} border border-line text-ink-muted opacity-60`}><Icon className="w-3.5 h-3.5" /> {missing}</span>;
  return <a href={href} target="_blank" rel="noopener noreferrer" className={`${BUTTON} hover:opacity-90 ${className}`}><Icon className="w-3.5 h-3.5" /> {label}</a>;
}

export default function OverdueAlert({ overdueBookings, units, business, now, onMarkReturned, onOpenDetail, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen);
  const [confirming, setConfirming] = useState(null);
  if (overdueBookings.length === 0) return null;

  return (
    <div className="mb-6 rounded-2xl border border-danger-border bg-danger-soft p-3 sm:p-4">
      <div className="flex items-center gap-3">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex-1 min-w-0 flex items-center gap-3 cursor-pointer">
        <BellRing className="w-5 h-5 text-danger-text shrink-0" />
        <span className="font-bold text-danger-strong text-left">{overdueBookings.length} sewa lewat jadwal kembali</span>
        <ChevronDown className={`w-4 h-4 ml-auto text-danger-text transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
        {!open && overdueBookings.length === 1 && (
          <button type="button" onClick={() => onOpenDetail(overdueBookings[0].booking.booking_id)} className={`${BUTTON} shrink-0 border border-danger-border text-danger-strong cursor-pointer`}>Buka booking</button>
        )}
      </div>
      {open && (
        <div className="mt-3 space-y-2 lg:max-h-72 lg:overflow-y-auto">
          {overdueBookings.map(({ booking: b }) => {
            const late = formatLate(b, now);
            const found = units.find((x) => x.unit_id === b.unit_id);
            const unit = found?.unit_name || b.unit_id;
            const penalty = lateFeeText(lateFee(b, found, now));
            const car = b.plate_number ? `${unit} (${b.plate_number})` : unit;
            const due = `${b.end_date} ${b.end_time || ""}`.trim();
            const toCustomer = `Halo ${b.customer_name}, kami dari ${business.business_name}. Sewa ${car} dengan kode ${b.booking_id} sudah jatuh tempo pada ${due} (terlambat ${late}).${penalty ? ` ${penalty}.` : ""} Mohon segera kembalikan unit atau hubungi kami untuk perpanjangan.`;
            const toOwner = `Laporan keterlambatan\n\nKode: ${b.booking_id}\nPelanggan: ${b.customer_name}\nNo. WA: ${b.phone_number}\nUnit: ${car}\nJatuh tempo: ${due}\nTerlambat: ${late}${penalty ? `\n${penalty}` : ""}`;
            return (
              <div key={b.booking_id} className="bg-surface rounded-xl border border-danger-border px-3 py-2.5 flex flex-col lg:flex-row lg:items-center gap-2">
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-ink flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <NamaNik nama={b.customer_name} nik={b.nik_masked} phone={b.phone_number} />
                    <span className="text-danger-text font-semibold">&bull; {!b.picked_up_at ? "serah terima belum dicatat: kendaraan jalan atau batal?" : late === "0 menit" ? "baru jatuh tempo" : `terlambat ${late}`}{penalty && ` • ${penalty}`}</span>
                  </div>
                  <div className="text-xs text-ink-muted mt-0.5 break-words">{car} &bull; {b.booking_id} &bull; Jatuh tempo {due}</div>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  <button type="button" onClick={() => onOpenDetail(b.booking_id)} className={`${BUTTON} border border-line text-ink cursor-pointer`}>Buka booking</button>
                  {b.picked_up_at && (
                    <>
                      <WaButton href={waLink(b.phone_number, toCustomer)} icon={MessageCircle} label="WA Pelanggan" missing="No. pelanggan kosong" className="bg-accent-soft text-accent-text border border-accent/30" />
                      <WaButton href={waLink(business.owner_wa, toOwner)} icon={UserRound} label="Lapor Owner" missing="Isi no. Owner di Konten Bisnis" className="border border-line text-ink" />
                      <button onClick={() => (confirming === b.booking_id ? onMarkReturned(b.booking_id, "Completed") : setConfirming(b.booking_id))} onBlur={() => setConfirming(null)} className={`${BUTTON} bg-danger-solid text-white hover:bg-danger-solid-hover cursor-pointer`}>
                        <CheckCircle2 className="w-3.5 h-3.5" /> {confirming === b.booking_id ? "Klik lagi untuk yakin" : "Tandai Dikembalikan"}
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
