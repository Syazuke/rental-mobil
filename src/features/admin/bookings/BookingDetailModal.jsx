"use client";

import { useState } from "react";
import { AlarmClock, MessageCircle, Repeat, Wrench, X } from "lucide-react";
import { buildCustomerWhatsAppUrl, buildOfferWhatsAppUrl, findSimilarUnits, formatLate, formatTarif, getOverdueDays, isPartnerBooking } from "@/lib/utils/format";
import { computeBookingPrice } from "@/lib/domain/pricing";
import { getStatusLabel } from "@/lib/domain/status";
import { getServiceLabel } from "@/lib/data/services";
import { findFleetConflict } from "@/lib/domain/guards";
import RentalPanel from "../components/RentalPanel";
import PaymentBox from "./PaymentBox";
import Corrections from "./Corrections";
import StatusBadge from "@/components/ui/StatusBadge";

function OfferList({ booking, unitName, candidates, business, onChangeUnit }) {
  const durationUnit = booking.duration_unit === "hour" ? "hour" : "day";
  const durationValue = Number(booking.duration_value) || Number(booking.duration) || 1;

  if (candidates.length === 0) {
    return (
      <div className="text-ink-muted">
        Tidak ada unit mirip yang tersedia untuk ditawarkan pada jadwal ini.
      </div>
    );
  }

  return candidates.map((u) => {
    const pricing = computeBookingPrice({
      unit: u,
      tariffs: business || {},
      durationUnit,
      durationValue,
      addon: booking.service_addon,
    });
    return (
      <div key={u.unit_id} className="bg-surface rounded-lg border border-line p-2.5 flex flex-wrap items-center gap-2">
        <div className="flex-1 min-w-0">
          <div className="font-bold text-ink">{u.unit_name}</div>
          <div className="text-ink-muted">
            {u.transmission || "-"} &bull; {u.seats || "-"} kursi &bull;{" "}
            {durationUnit === "hour" && Number(u.hourly_price) > 0
              ? `${formatTarif(u.hourly_price)}/jam`
              : Number(u.price) > 0
                ? `${formatTarif(u.price)}/hari`
                : formatTarif(u.price)}
          </div>
        </div>
        <a
          href={buildOfferWhatsAppUrl(business.business_name, booking, unitName, u, pricing.total)}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-1.5 rounded-lg bg-accent-soft text-accent border border-accent/30 font-bold"
        >
          Tawarkan via WA
        </a>
        <button onClick={() => onChangeUnit(booking.booking_id, u.unit_id)} className="px-3 py-1.5 rounded-lg bg-brand text-brand-fg font-bold cursor-pointer">
          Pelanggan setuju, ganti unit
        </button>
      </div>
    );
  });
}

export default function BookingDetailModal({
  booking,
  unit,
  bookings,
  units,
  business,
  now,
  onClose,
  onUpdateStatus,
  onSetVehicleRepaired,
  onChangeUnit,
}) {
  const [showOffers, setShowOffers] = useState(false);
  const overdueDays = getOverdueDays(booking, now);
  const isPartner = isPartnerBooking(booking);
  const unitName = unit ? unit.unit_name : booking.unit_id;
  const isPending = booking.booking_status === "Pending";
  const conflict = isPending
    ? findFleetConflict(bookings, booking, unit)
    : null;
  const candidates = isPending ? findSimilarUnits(units, bookings, booking) : [];
  const hasBreakdown = [
    booking.rental_fee,
    booking.delivery_fee,
    booking.driver_fee,
    booking.deposit_fee,
  ].some((value) => Number(value) > 0);
  const durationUnit = booking.duration_unit === "hour" ? "hour" : "day";
  const durationValue = Number(booking.duration_value) || Number(booking.duration) || 1;

  async function confirmWithSource(source) {
    if (source === "partner" && !window.confirm(`Konfirmasi booking ${booking.booking_id} memakai unit rekanan?`)) return;
    if ((await onUpdateStatus(booking.booking_id, "Confirmed", { unit_source: source })).ok) onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-overlay backdrop-blur-sm">
      <div className="bg-surface border border-line rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto overflow-x-hidden break-words shadow-2xl text-ink">
        <div className="sticky top-0 bg-surface border-b border-line-subtle px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between rounded-t-3xl z-10">
          <h3 className="font-bold text-lg text-ink">Detail Permintaan Booking</h3>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-elevated hover:bg-hover flex items-center justify-center text-ink-muted cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-3 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><div className="text-xs text-ink-muted">Kode Booking</div><div className="text-lg font-extrabold text-brand-text">{booking.booking_id}</div></div>
            <div className="flex flex-wrap justify-end gap-1.5">
              <StatusBadge status={booking.booking_status} />
              {isPartner && <StatusBadge status="rekanan" label="Unit Rekanan" />}
              {overdueDays > 0 && <StatusBadge status="overdue" label={`Belum Dikembalikan (${formatLate(booking, now)})`} />}
            </div>
          </div>
          {overdueDays > 0 && (
            <div className="p-3 rounded-xl bg-danger-soft border border-danger-border text-xs text-danger-text flex items-start gap-2">
              <AlarmClock className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <strong>Batas waktu pengembalian sudah lewat ({booking.end_date} {booking.end_time}).</strong> Unit belum ditandai dikembalikan. Hubungi customer atau tekan &ldquo;Dikembalikan&rdquo; setelah unit kembali.
              </span>
            </div>
          )}
          {conflict && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs space-y-3">
              <div className="text-red-400">
                <strong>Unit ini bentrok</strong> dengan {conflict.booking_id} ({conflict.customer_name}, {conflict.start_date} s/d {conflict.end_date}). Peringatan bentrok hanya terlihat admin. Tawarkan unit pengganti atau konfirmasi memakai unit rekanan.
              </div>
              {candidates.length === 0 && (
                <div className="text-ink-muted">Tidak ada unit mirip yang tersedia di tanggal ini.</div>
              )}
              <OfferList booking={booking} unitName={unitName} candidates={candidates} business={business} onChangeUnit={onChangeUnit} />
              <button
                onClick={() => confirmWithSource("partner")}
                className="w-full py-2 rounded-lg bg-elevated border border-line text-ink font-bold cursor-pointer"
              >
                Tetap {unitName}, pinjam dari rekanan
              </button>
            </div>
          )}
          {isPending && !conflict && candidates.length > 0 && (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setShowOffers((value) => !value)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-elevated border border-line text-ink-secondary text-xs font-bold hover:bg-hover cursor-pointer"
              >
                <Repeat className="w-4 h-4" />
                {showOffers ? "Sembunyikan unit pengganti" : "Tawarkan unit pengganti"}
              </button>
              {showOffers && (
                <div className="p-3.5 rounded-xl bg-elevated border border-line text-xs space-y-3">
                  <div className="text-ink-muted">Pilih unit pengganti untuk ditawarkan ke pelanggan melalui WhatsApp.</div>
                  <OfferList booking={booking} unitName={unitName} candidates={candidates} business={business} onChangeUnit={onChangeUnit} />
                </div>
              )}
            </div>
          )}
          <div className="bg-elevated rounded-2xl p-4 text-sm space-y-2 border border-line">
            <div className="flex justify-between gap-4"><span className="text-ink-muted">Pelanggan</span><span className="font-semibold">{booking.customer_name} ({booking.phone_number})</span></div>
            <div className="flex justify-between gap-4"><span className="text-ink-muted">Unit</span><span className="font-semibold">{unitName}</span></div>
            {booking.service_package && (
              <div className="flex justify-between gap-4"><span className="text-ink-muted">Layanan</span><span className="font-semibold">{getServiceLabel(booking.service_package)}</span></div>
            )}
            <div className="flex justify-between gap-4">
              <span className="text-ink-muted">Periode</span>
              <span className="font-semibold text-right">
                {durationUnit === "hour"
                  ? `${booking.start_date} s/d ${booking.end_date} (${durationValue} jam)`
                  : `${booking.start_date} s/d ${booking.end_date} (${durationValue} hari)`}
              </span>
            </div>
            <div className="flex justify-between gap-4"><span className="text-ink-muted">Lokasi</span><span className="font-semibold">{booking.pickup_location || "-"}</span></div>
            <div className="flex justify-between gap-4"><span className="text-ink-muted">Catatan</span><span className="text-right">{booking.notes || "-"}</span></div>
            <div className="pt-2 border-t border-line-subtle space-y-1.5">
              {hasBreakdown ? (
                <>
                  <div className="flex justify-between text-xs"><span className="text-ink-muted">Sewa</span><span className="font-semibold">{formatTarif(booking.rental_fee)}</span></div>
                  {Number(booking.delivery_fee) > 0 && (
                    <div className="flex justify-between text-xs"><span className="text-ink-muted">Antar-jemput</span><span className="font-semibold">{formatTarif(booking.delivery_fee)}</span></div>
                  )}
                  {Number(booking.driver_fee) > 0 && (
                    <div className="flex justify-between text-xs"><span className="text-ink-muted">Supir</span><span className="font-semibold">{formatTarif(booking.driver_fee)}</span></div>
                  )}
                </>
              ) : null}
              <div className="flex justify-between pt-1 border-t border-line-subtle">
                <span className="font-bold">Estimasi Total</span>
                <span className="font-extrabold text-brand-text">{formatTarif(booking.estimated_price)}</span>
              </div>
              {Number(booking.deposit_fee) > 0 && (
                <div className="flex justify-between text-xs"><span className="text-ink-muted">Deposit jaminan (di luar total)</span><span className="font-semibold">{formatTarif(booking.deposit_fee)}</span></div>
              )}
            </div>
          </div>
          <PaymentBox key={`pay-${booking.booking_id}`} booking={booking} />
          <RentalPanel key={booking.booking_id} booking={booking} unitName={unit?.unit_name || booking.unit_id} business={business} vehicles={unit?.vehicles} now={now} />
          <div className="flex flex-wrap gap-2">
            {isPending && !conflict && (
              <>
                <button onClick={() => confirmWithSource("own")} className="flex-1 py-2 rounded-xl bg-accent hover:bg-accent-hover text-black text-xs font-semibold cursor-pointer">Konfirmasi — Unit Sendiri</button>
                <button onClick={() => confirmWithSource("partner")} className="flex-1 py-2 rounded-xl bg-elevated border border-line text-ink text-xs font-semibold cursor-pointer">Konfirmasi — Rekanan</button>
              </>
            )}
            {booking.booking_status === "Confirmed" && (
              <button onClick={() => window.confirm(`Mobil ${booking.customer_name} sudah kembali?${booking.due > 0 ? `\nSisa tagihan Rp ${Number(booking.due).toLocaleString("id-ID")} BELUM dibayar.` : ""}`) && onUpdateStatus(booking.booking_id, "Completed")} className="flex-1 py-2 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-xs font-semibold cursor-pointer">Dikembalikan</button>
            )}
            {isPending && (
              <button onClick={() => { const reason = window.prompt("Alasan tolak:"); if (reason?.trim()) { onUpdateStatus(booking.booking_id, "Rejected", { reason }); onClose(); } }} className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer">Tolak</button>
            )}
            {["Pending", "Confirmed"].includes(booking.booking_status) && (
              <button onClick={() => { const reason = window.prompt("Alasan batalkan:"); if (reason?.trim()) { onUpdateStatus(booking.booking_id, "Cancelled", { reason }); onClose(); } }} className="flex-1 py-2 rounded-xl bg-zinc-700 hover:bg-zinc-600 text-white text-xs font-semibold cursor-pointer">Batalkan</button>
            )}
          </div>

          <Corrections key={`fix-${booking.booking_id}`} booking={booking} />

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
            href={buildCustomerWhatsAppUrl(business.business_name, booking, unitName)}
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
                  {h.unit_source && (
                    <span className="ml-1.5 text-[10px] font-bold text-brand-text">
                      ({h.unit_source === "partner" ? "Rekanan" : "Unit Sendiri"})
                    </span>
                  )}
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
