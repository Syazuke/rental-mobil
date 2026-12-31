import { CheckCircle2, MessageCircle } from "lucide-react";
import { buildWhatsAppUrl, formatDateTimeDisplay, formatTarif } from "@/lib/utils/format";
import { durationLabel } from "@/lib/domain/rental";
import { getStatusLabel } from "@/lib/domain/status";
import { getServiceLabel } from "@/lib/data/services";

export default function BookingSuccess({ submitted, selectedUnit, business, onDone }) {
  const isHourly = submitted.duration_unit === "hour";
  const periodText = isHourly
    ? `${formatDateTimeDisplay(submitted.start_datetime || `${submitted.start_date} ${submitted.start_time || ""}`)} s/d ${formatDateTimeDisplay(submitted.end_datetime || `${submitted.end_date} ${submitted.end_time || ""}`)} (${durationLabel(submitted)})`
    : `${submitted.start_date} s/d ${submitted.end_date} (${durationLabel(submitted)})`;
  const waUrl = buildWhatsAppUrl(
    business.wa_number,
    business.business_name,
    submitted,
    selectedUnit.unit_name
  );
  const addon = submitted.service_addon || "none";
  const rows = [
    ["Sewa", formatTarif(submitted.rental_fee)],
  ];
  if (addon === "delivery") rows.push(["Antar-jemput", formatTarif(submitted.delivery_fee)]);
  if (addon === "driver") rows.push(["Supir", formatTarif(submitted.driver_fee)]);
  if (Number(submitted.deposit_fee) > 0) rows.push(["Deposit jaminan (di luar total)", formatTarif(submitted.deposit_fee)]);

  return (
    <div className="text-center py-4 space-y-5">
      <div className="w-16 h-16 rounded-full bg-accent-soft text-accent-text border border-accent/30 flex items-center justify-center mx-auto">
        <CheckCircle2 className="w-9 h-9" />
      </div>
      <div>
        <h3 className="text-xl font-extrabold text-ink">Permintaan Booking Terkirim!</h3>
        <p className="text-sm text-ink-muted mt-1">
          Kode booking Anda: <strong className="text-brand-text">{submitted.booking_id}</strong> &bull; Status: <strong className="text-ink">{getStatusLabel(submitted.booking_status)}</strong>
        </p>
      </div>
      <div className="bg-elevated rounded-2xl p-4 text-left text-sm space-y-2 border border-line text-ink">
        <div className="flex justify-between"><span className="text-ink-muted">Pelanggan</span><span className="font-semibold">{submitted.customer_name}</span></div>
        <div className="flex justify-between"><span className="text-ink-muted">Unit</span><span className="font-semibold">{selectedUnit.unit_name}</span></div>
        {submitted.service_package && (
          <div className="flex justify-between"><span className="text-ink-muted">Layanan</span><span className="font-semibold">{getServiceLabel(submitted.service_package)}</span></div>
        )}
        <div className="flex justify-between gap-4"><span className="text-ink-muted shrink-0">{isHourly ? "Waktu Sewa" : "Tanggal"}</span><span className="font-semibold text-right">{periodText}</span></div>
        <div className="pt-2 border-t border-line-subtle space-y-1.5">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between text-xs">
              <span className="text-ink-muted">{label}</span>
              <span className="font-semibold">{value}</span>
            </div>
          ))}
        </div>
        <div className="flex justify-between pt-2 border-t border-line-subtle">
          <span className="font-bold">Estimasi Total</span>
          <span className="font-extrabold text-brand-text">{formatTarif(submitted.estimated_price)}</span>
        </div>
      </div>
      <p className="text-xs text-ink-muted leading-relaxed text-left bg-brand-soft border border-brand/25 rounded-xl p-3">
        Status booking masih <strong className="text-ink">Menunggu Konfirmasi</strong>. Ketersediaan unit dan jadwal belum dijamin sampai admin mengonfirmasi melalui WhatsApp. Jangan melakukan pembayaran sebelum ada konfirmasi admin.
      </p>
      <div className="space-y-2.5">
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-3.5 rounded-xl bg-accent hover:bg-accent-hover text-accent-fg font-semibold text-sm transition flex items-center justify-center gap-2"
        >
          <MessageCircle className="w-4 h-4" />
          Lanjutkan ke WhatsApp Admin
        </a>
        {onDone && (
          <button onClick={onDone} className="w-full py-3 rounded-xl bg-elevated hover:bg-hover text-ink-secondary font-semibold text-sm transition border border-line cursor-pointer">
            Selesai
          </button>
        )}
      </div>
    </div>
  );
}
