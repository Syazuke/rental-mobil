"use client";

import { garageStatus, garageWarning } from "@/lib/domain/garage";
import { durationLabel } from "@/lib/domain/rental";
import { useState } from "react";
import { AlarmClock, MessageCircle, Repeat, Wrench, X } from "lucide-react";
import { buildCustomerWhatsAppUrl, findSimilarUnits, formatLate, formatTarif, getOverdueDays, isPartnerBooking } from "@/lib/utils/format";
import { getStatusLabel } from "@/lib/domain/status";
import { getServiceLabel } from "@/lib/data/services";
import { findFleetConflict } from "@/lib/domain/guards";
import RentalPanel, { saveDraft } from "../components/RentalPanel";
import { lateFee, lateFeeText } from "@/lib/domain/lateFee";
import { useRental } from "@/context/RentalContext";
import PaymentBox from "./PaymentBox";
import Corrections from "./Corrections";
import StatusBadge from "@/components/ui/StatusBadge";
import OfferList from "./OfferList";
import { repeatFields, requestRepeat } from "./pesanLagi";
import { api } from "@/lib/utils/api";
import UnitCheck from "./UnitCheck";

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
  onRepeat,
}) {
  const [showOffers, setShowOffers] = useState(false);
  const { reload, showToast } = useRental();
  async function keepDraft() {
    try {
      if (await saveDraft(booking)) await reload();
      return true;
    } catch (err) {
      showToast(`Data belum tersimpan, status tidak diubah. ${err.message}`, "error");
      return false;
    }
  }
  async function pesanLagi() {
    try {
      const { nik, address, address_ktp } = await api(`/api/bookings/${encodeURIComponent(booking.booking_id)}/detail`);
      const values = { ...repeatFields(booking), nik, address, address_ktp, customer_name: booking.customer_name, phone_number: booking.phone_number, source: "Langganan", source_detail: "Pesan lagi" };
      if (!units.some((u) => u.unit_id === values.unit_id && u.active)) values.unit_id = "";
      onRepeat();
      requestRepeat(values);
    } catch (err) {
      showToast(err.message, "error");
    }
  }
  const overdueDays = getOverdueDays(booking, now);
  const isPartner = isPartnerBooking(booking);
  const unitName = unit ? unit.unit_name : booking.unit_id;
  const isPending = booking.booking_status === "Pending";
  const conflict = isPending
    ? findFleetConflict(bookings, booking, unit)
    : null;
  const garage = garageWarning(bookings, booking, unit);
  const freePlates = isPending && !garage && !isPartner ? garageStatus(bookings, booking, unit) : null;
  // Unit pengganti yang ditawarkan harus benar-benar ada di garasi.
  const inGarage = units.filter((u) => u.unit_id === booking.unit_id || !garageStatus(bookings, { ...booking, unit_id: u.unit_id, plate_number: "" }, u).warning);
  const candidates = isPending ? findSimilarUnits(inGarage, bookings, booking) : [];
  const hasBreakdown = [
    booking.rental_fee,
    booking.delivery_fee,
    booking.driver_fee,
    booking.deposit_fee,
  ].some((value) => Number(value) > 0);
  async function confirmWithSource(source) {
    if (source === "own" && garage && !window.confirm(`${garage}\nTetap konfirmasi memakai unit sendiri?`)) return;
    const partnerName = source === "partner" ? window.prompt(`Booking ${booking.customer_name} memakai unit rekanan.\nNama rekan:`, booking.partner_name || "")?.trim() : "";
    if (source === "partner" && !partnerName) return;
    if (!(await keepDraft())) return;
    if ((await onUpdateStatus(booking.booking_id, "Confirmed", { unit_source: source, partner_name: partnerName })).ok) onClose();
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
            <div><div className="text-lg font-extrabold text-ink">{booking.customer_name}</div><div className="text-sm text-ink-muted">{booking.phone_number}</div></div>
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
          {garage && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400">
              <strong>{garage}</strong> {isPending ? "Ganti mobil atau pinjam rekanan. Hanya terlihat admin." : "Ganti plat atau hubungi pelanggan."}
            </div>
          )}
          {freePlates && (
            <div className="text-xs text-ink-muted">Plat kosong: {freePlates.free.join(", ")}. {freePlates.note}</div>
          )}
          {garage && isPending && !conflict && candidates.length > 0 && (
            <div className="space-y-3 text-xs">
              <OfferList booking={booking} unitName={unitName} candidates={candidates} business={business} onChangeUnit={onChangeUnit} />
            </div>
          )}
          {conflict && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs space-y-3">
              <div className="text-red-400">
                <strong>Unit ini bentrok</strong> dengan pesanan {conflict.customer_name} ({conflict.start_date} s/d {conflict.end_date}). Peringatan bentrok hanya terlihat admin. Tawarkan unit pengganti atau konfirmasi memakai unit rekanan.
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
          {isPending && !conflict && !garage && candidates.length > 0 && (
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
                {booking.start_date} s/d {booking.end_date} ({durationLabel(booking)})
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
          <RentalPanel key={booking.booking_id} booking={booking} unitName={unit?.unit_name || booking.unit_id} business={business} vehicles={unit?.vehicles} unit={unit} now={now} />
          <div className="flex flex-wrap gap-2">
            {isPending && !conflict && (
              <>
                <button onClick={() => confirmWithSource("own")} className="flex-1 py-2 rounded-xl bg-accent hover:bg-accent-hover text-accent-fg text-xs font-semibold cursor-pointer">Konfirmasi — Unit Sendiri</button>
                <button onClick={() => confirmWithSource("partner")} className="flex-1 py-2 rounded-xl bg-elevated border border-line text-ink text-xs font-semibold cursor-pointer">Konfirmasi — Rekanan</button>
              </>
            )}
            {booking.booking_status === "Confirmed" && (
              <button onClick={async () => window.confirm(`Kendaraan ${booking.customer_name} sudah kembali?${booking.due > 0 ? `\nSisa tagihan Rp ${Number(booking.due).toLocaleString("id-ID")} BELUM dibayar.` : ""}${lateFee(booking, unit).hours ? `\n${lateFeeText(lateFee(booking, unit))}. Catat di menu Tagihan.` : ""}`) && (await keepDraft()) && onUpdateStatus(booking.booking_id, "Completed")} className="flex-1 py-2 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-xs font-semibold cursor-pointer">Dikembalikan</button>
            )}
            {isPending && (
              <button onClick={() => { const reason = window.prompt("Alasan tolak:"); if (reason?.trim()) { onUpdateStatus(booking.booking_id, "Rejected", { reason }); onClose(); } }} className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer">Tolak</button>
            )}
            {["Pending", "Confirmed"].includes(booking.booking_status) && (
              <button onClick={() => { const reason = window.prompt("Alasan batalkan:"); if (reason?.trim()) { onUpdateStatus(booking.booking_id, "Cancelled", { reason }); onClose(); } }} className="flex-1 py-2 rounded-xl bg-zinc-700 hover:bg-zinc-600 text-white text-xs font-semibold cursor-pointer">Batalkan</button>
            )}
          </div>

          {onRepeat && (
            <button type="button" onClick={pesanLagi} className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm font-semibold hover:bg-hover cursor-pointer">
              <Repeat className="w-4 h-4" /> Pesan lagi
            </button>
          )}

          {booking.booking_status === "Completed" && <UnitCheck key={`check-${booking.booking_id}`} booking={booking} />}

          <Corrections key={`fix-${booking.booking_id}`} booking={booking} />

          {booking.booking_status === "Completed" && booking.damage_note?.startsWith("Rusak:") && (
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
          )}
          <a
            href={buildCustomerWhatsAppUrl(business.business_name, booking, unitName, unit, now)}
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