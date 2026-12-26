"use client";

import { AlarmClock, MessageCircle, Wrench, X } from "lucide-react";
import { buildWhatsAppUrl, formatRupiah, getOverdueDays, hasBookingConflict } from "@/lib/format";
import { getStatusLabel } from "@/lib/status";
import { getServiceLabel } from "@/lib/services";
import StatusBadge from "@/components/StatusBadge";

export default function BookingDetailModal({
  booking,
  unit,
  bookings,
  business,
  now,
  onClose,
  onUpdateStatus,
  onSetVehicleRepaired,
}) {
  const overdueDays = getOverdueDays(booking, now);
  const conflict =
    booking.booking_status === "Pending"
      ? hasBookingConflict(bookings, booking.unit_id, booking.start_date, booking.end_date, booking.booking_id)
      : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay backdrop-blur-sm">
      <div className="bg-surface border border-line rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl text-ink">
        <div className="sticky top-0 bg-surface border-b border-line-subtle px-6 py-4 flex items-center justify-between rounded-t-3xl">
          <h3 className="font-bold text-lg text-ink">Detail Permintaan Booking</h3>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-elevated hover:bg-hover flex items-center justify-center text-ink-muted cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div><div className="text-xs text-ink-muted">Kode Booking</div><div className="text-lg font-extrabold text-brand-text">{booking.booking_id}</div></div>
            <div className="flex flex-wrap justify-end gap-1.5">
              <StatusBadge status={booking.booking_status} />
              {overdueDays > 0 && <StatusBadge status="overdue" label={`Belum Dikembalikan (${overdueDays} hari)`} />}
            </div>
          </div>
          {overdueDays > 0 && (
            <div className="p-3 rounded-xl bg-danger-soft border border-danger-border text-xs text-danger-text flex items-start gap-2">
              <AlarmClock className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <strong>Batas waktu pengembalian sudah lewat ({booking.end_date}).</strong> Unit belum ditandai dikembalikan. Hubungi customer atau tekan &ldquo;Dikembalikan&rdquo; setelah unit kembali.
              </span>
            </div>
          )}
          {conflict && (
            <div className="p-3 rounded-xl bg-danger-soft border border-danger-border text-xs text-danger-text">
              <strong>Peringatan Double Booking (BR-06):</strong> Unit ini sudah dikonfirmasi pada {conflict.start_date} s/d {conflict.end_date} oleh {conflict.customer_name} ({conflict.booking_id}).
            </div>
          )}
          <div className="bg-elevated rounded-2xl p-4 text-sm space-y-2 border border-line">
            <div className="flex justify-between"><span className="text-ink-muted">Pelanggan</span><span className="font-semibold">{booking.customer_name} ({booking.phone_number})</span></div>
            <div className="flex justify-between"><span className="text-ink-muted">Unit</span><span className="font-semibold">{unit ? unit.unit_name : booking.unit_id}</span></div>
            {booking.service_package && (
              <div className="flex justify-between"><span className="text-ink-muted">Layanan</span><span className="font-semibold">{getServiceLabel(booking.service_package)}</span></div>
            )}
            <div className="flex justify-between"><span className="text-ink-muted">Periode</span><span className="font-semibold">{booking.start_date} s/d {booking.end_date} ({booking.duration} hari)</span></div>
            <div className="flex justify-between"><span className="text-ink-muted">Lokasi</span><span className="font-semibold">{booking.pickup_location || "-"}</span></div>
            <div className="flex justify-between"><span className="text-ink-muted">Catatan</span><span className="text-right">{booking.notes || "-"}</span></div>
            <div className="flex justify-between pt-2 border-t border-line-subtle"><span className="font-bold">Estimasi Biaya</span><span className="font-extrabold text-brand-text">{formatRupiah(booking.estimated_price)}</span></div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button onClick={async () => { if ((await onUpdateStatus(booking.booking_id, "Confirmed")).ok) onClose(); }} className="py-2 rounded-xl bg-accent hover:bg-accent-hover text-accent-fg text-xs font-semibold cursor-pointer">Konfirmasi</button>
            <button onClick={() => onUpdateStatus(booking.booking_id, "Completed")} className="py-2 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-xs font-semibold cursor-pointer">Dikembalikan</button>
            <button onClick={() => { onUpdateStatus(booking.booking_id, "Rejected"); onClose(); }} className="py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer">Tolak</button>
            <button onClick={() => { onUpdateStatus(booking.booking_id, "Cancelled"); onClose(); }} className="py-2 rounded-xl bg-zinc-700 hover:bg-zinc-600 text-white text-xs font-semibold cursor-pointer">Batalkan</button>
          </div>

          {booking.booking_status === "Completed" ? (
            <div
              className={`p-4 rounded-2xl border ${
                booking.vehicle_repaired
                  ? "bg-accent-soft border-accent/30"
                  : "bg-brand-soft border-brand/35"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                <div className="flex items-start gap-2.5">
                  <Wrench className={`w-4 h-4 mt-0.5 shrink-0 ${booking.vehicle_repaired ? "text-accent-text" : "text-brand-text"}`} />
                  <div>
                    <div className="text-sm font-bold text-ink">Status Perbaikan Kendaraan</div>
                    <p className="text-xs text-ink-muted mt-0.5">
                      {booking.vehicle_repaired
                        ? "Kendaraan sudah diperbaiki. Baris laporan Excel akan berwarna hijau."
                        : "Sewa sudah selesai, tetapi kendaraan belum ditandai diperbaiki. Baris laporan Excel masih putih."}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onSetVehicleRepaired(booking.booking_id, !booking.vehicle_repaired)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition cursor-pointer ${
                    booking.vehicle_repaired
                      ? "bg-surface text-ink-secondary border border-line hover:bg-hover"
                      : "bg-accent hover:bg-accent-hover text-accent-fg"
                  }`}
                >
                  {booking.vehicle_repaired ? "Batalkan Tanda Perbaikan" : "Tandai Sudah Diperbaiki"}
                </button>
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-elevated border border-line text-xs text-ink-muted flex items-start gap-2">
              <Wrench className="w-4 h-4 mt-0.5 shrink-0 text-ink-subtle" />
              <span>Tandai booking sebagai <strong className="text-ink-secondary">Dikembalikan</strong> terlebih dahulu, lalu Anda dapat menandai kendaraan sudah diperbaiki agar baris laporan berwarna hijau.</span>
            </div>
          )}
          <a
            href={buildWhatsAppUrl(business.wa_number, business.business_name, booking, unit ? unit.unit_name : booking.unit_id)}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 rounded-xl bg-accent-soft text-accent-text border border-accent/30 text-xs font-bold flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" /> Hubungi Pelanggan via WhatsApp
          </a>
          <div>
            <h4 className="text-xs font-bold text-ink mb-2">Riwayat Status (BR-09)</h4>
            <div className="space-y-2 border-l-2 border-brand/40 pl-3">
              {(booking.history || []).map((h, i) => (
                <div key={i} className="text-xs">
                  <span className="font-bold text-ink">{getStatusLabel(h.status)}</span>
                  <span className="text-ink-subtle"> &bull; {h.time}</span>
                  <div className="text-ink-muted">{h.note}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
