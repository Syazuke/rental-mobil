"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, MessageCircle, Send } from "lucide-react";
import { buildWhatsAppUrl, calcDays, formatRupiah, todayISO, priceLabel } from "@/lib/format";
import { getStatusLabel } from "@/lib/status";
import { useRental } from "@/context/RentalContext";
import { isSupabaseConfigured, supabase } from "@/lib/supabaseClient";

export default function BookingForm({ defaultUnitId, prefill = {}, onDone }) {
  const { business, units, bookings, addBooking } = useRental();
  const activeUnits = useMemo(() => units.filter((u) => u.active), [units]);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [unitId, setUnitId] = useState(defaultUnitId || activeUnits[0]?.unit_id || "UNT-001");
  const [startDate, setStartDate] = useState(prefill.start || todayISO(1));
  const [endDate, setEndDate] = useState(prefill.end || todayISO(3));
  const [pickupLocation, setPickupLocation] = useState(prefill.pickup || "Kantor cv.arshakarentcar Tasikmalaya");
  const [addon, setAddon] = useState("none");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  const selectedUnit = useMemo(
    () => activeUnits.find((u) => u.unit_id === unitId) || activeUnits[0],
    [activeUnits, unitId]
  );

  const invalidDate = new Date(endDate) < new Date(startDate);
  const duration = invalidDate ? 0 : calcDays(startDate, endDate);
  const addonFee = addon === "delivery" ? 75000 : addon === "driver" && selectedUnit?.service_type !== "Dengan Supir" ? 150000 * duration : 0;
  const totalEstimate = selectedUnit ? selectedUnit.price * duration + addonFee : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const cleanPhone = phone.replace(/[^0-9+]/g, "");
    if (name.trim().length < 2) {
      setError("Nama lengkap minimal 2 karakter.");
      return;
    }
    if (!/^(\+62|62|0)8[1-9][0-9]{6,11}$/.test(cleanPhone)) {
      setError("Format nomor WhatsApp tidak valid. Gunakan format 08xx atau +628xx.");
      return;
    }
    if (!selectedUnit || !selectedUnit.active) {
      setError("Unit yang dipilih tidak aktif atau tidak ditemukan (BR-07).");
      return;
    }
    if (invalidDate) {
      setError("Tanggal selesai tidak boleh lebih awal dari tanggal mulai (BR-03).");
      return;
    }

    setSubmitting(true);
    const bookingId = `BK-2026-${String(bookings.length + 1).padStart(3, "0")}`;
    const bookingPayload = {
      booking_id: bookingId,
      customer_name: name.trim(),
      phone_number: cleanPhone,
      unit_id: selectedUnit.unit_id,
      start_date: startDate,
      end_date: endDate,
      duration,
      pickup_location: pickupLocation.trim(),
      return_location: prefill.returnLoc || pickupLocation.trim(),
      service_addon: addon,
      addon_fee: addonFee,
      unit_price_snapshot: selectedUnit.price,
      estimated_price: totalEstimate,
      booking_status: "Pending",
      notes: notes.trim(),
      history: [{ status: "Pending", time: new Date().toLocaleString("id-ID"), note: "Booking dikirim pelanggan" }],
    };

    try {
      if (isSupabaseConfigured && supabase) {
        const { data: customer, error: cErr } = await supabase
          .from("customers")
          .insert({ customer_name: bookingPayload.customer_name, phone_number: bookingPayload.phone_number })
          .select("customer_id")
          .single();
        if (cErr) throw cErr;

        const { error: bErr } = await supabase.from("bookings").insert({
          booking_id: bookingPayload.booking_id,
          customer_id: customer.customer_id,
          unit_id: bookingPayload.unit_id,
          start_date: bookingPayload.start_date,
          end_date: bookingPayload.end_date,
          duration: bookingPayload.duration,
          pickup_location: bookingPayload.pickup_location,
          return_location: bookingPayload.return_location,
          service_addon: bookingPayload.service_addon,
          addon_fee: bookingPayload.addon_fee,
          unit_price_snapshot: bookingPayload.unit_price_snapshot,
          estimated_price: bookingPayload.estimated_price,
          booking_status: "Pending",
          notes: bookingPayload.notes,
        });
        if (bErr) throw bErr;
      }
      addBooking(bookingPayload);
      setSubmitted(bookingPayload);
    } catch (err) {
      setError(err.message || "Gagal menyimpan booking.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted && selectedUnit) {
    const waUrl = buildWhatsAppUrl(
      business.wa_number,
      business.business_name,
      submitted,
      selectedUnit.unit_name
    );

    return (
      <div className="text-center py-4 space-y-5">
        <div className="w-16 h-16 rounded-full bg-accent-soft text-accent border border-accent/30 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <div>
          <h3 className="text-xl font-extrabold text-zinc-100">Permintaan Booking Terkirim!</h3>
          <p className="text-sm text-zinc-400 mt-1">
            Kode booking Anda: <strong className="text-brand">{submitted.booking_id}</strong> &bull; Status: <strong>{getStatusLabel(submitted.booking_status)}</strong>
          </p>
        </div>
        <div className="bg-surface rounded-2xl p-4 text-left text-sm space-y-2 border border-white/10">
          <div className="flex justify-between"><span className="text-zinc-400">Pelanggan</span><span className="font-semibold">{submitted.customer_name}</span></div>
          <div className="flex justify-between"><span className="text-zinc-400">Unit</span><span className="font-semibold">{selectedUnit.unit_name}</span></div>
          <div className="flex justify-between"><span className="text-zinc-400">Tanggal</span><span className="font-semibold">{submitted.start_date} s/d {submitted.end_date} ({submitted.duration} hari)</span></div>
          <div className="flex justify-between pt-2 border-t border-white/10"><span className="font-bold">Estimasi Biaya</span><span className="font-extrabold text-brand">{formatRupiah(submitted.estimated_price)}</span></div>
        </div>
        <div className="space-y-2.5">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3.5 rounded-xl bg-accent hover:bg-accent-hover text-black font-semibold text-sm transition flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            Lanjutkan ke WhatsApp Admin
          </a>
          {onDone && (
            <button onClick={onDone} className="w-full py-3 rounded-xl bg-elevated hover:bg-white/10 text-zinc-200 font-semibold text-sm transition">
              Selesai
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold text-zinc-300 mb-1 block">Nama Lengkap *</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm focus:ring-2 focus:ring-brand/30 focus:outline-none" placeholder="Contoh: Budi Santoso" />
        </div>
        <div>
          <label className="text-xs font-semibold text-zinc-300 mb-1 block">Nomor WhatsApp *</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} required className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm focus:ring-2 focus:ring-brand/30 focus:outline-none" placeholder="0812xxxxxxxx" />
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold text-zinc-300 mb-1 block">Pilih Unit Kendaraan *</label>
        <select value={unitId} onChange={(e) => setUnitId(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm focus:ring-2 focus:ring-brand/30 focus:outline-none">
          {activeUnits.map((u) => (
            <option key={u.unit_id} value={u.unit_id}>
              {u.unit_name} ({priceLabel(u.price)})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold text-zinc-300 mb-1 block">Tanggal Mulai *</label>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm focus:ring-2 focus:ring-brand/30 focus:outline-none" />
        </div>
        <div>
          <label className="text-xs font-semibold text-zinc-300 mb-1 block">Tanggal Selesai *</label>
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm focus:ring-2 focus:ring-brand/30 focus:outline-none" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold text-zinc-300 mb-1 block">Lokasi Pengambilan</label>
          <input value={pickupLocation} onChange={(e) => setPickupLocation(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm focus:ring-2 focus:ring-brand/30 focus:outline-none" />
        </div>
        <div>
          <label className="text-xs font-semibold text-zinc-300 mb-1 block">Layanan Tambahan</label>
          <select value={addon} onChange={(e) => setAddon(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm focus:ring-2 focus:ring-brand/30 focus:outline-none">
            <option value="none">Lepas Kunci (Rp 0)</option>
            <option value="delivery">Antar-Jemput Unit (+Rp 75.000)</option>
            <option value="driver">Dengan Supir (+Rp 150.000 / hari)</option>
          </select>
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold text-zinc-300 mb-1 block">Catatan Tambahan</label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Jam pengambilan, permintaan khusus, dll." className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm focus:ring-2 focus:ring-brand/30 focus:outline-none" />
      </div>

      <div className="bg-brand-soft rounded-2xl p-4 border border-brand/30">
        {invalidDate || !selectedUnit ? (
          <p className="text-xs font-semibold text-red-400">Tanggal selesai tidak boleh lebih awal dari tanggal mulai.</p>
        ) : (
          <>
            <div className="flex justify-between text-xs text-zinc-300 mb-1">
              <span>Sewa {selectedUnit.unit_name} &times; {duration} hari</span>
              <span className="font-semibold">{selectedUnit.price > 0 ? formatRupiah(selectedUnit.price * duration) : "Dikonfirmasi admin"}</span>
            </div>
            {addonFee > 0 && (
              <div className="flex justify-between text-xs text-zinc-300 mb-2">
                <span>Biaya layanan tambahan</span>
                <span className="font-semibold">{formatRupiah(addonFee)}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-brand/20">
              <span className="text-sm font-bold text-zinc-100">Estimasi Biaya</span>
              <span className="text-lg font-extrabold text-brand">{selectedUnit?.price > 0 ? formatRupiah(totalEstimate) : "Dikonfirmasi admin"}</span>
            </div>
            <p className="text-[11px] text-zinc-400 mt-1">*Estimasi bukan tagihan final sebelum dikonfirmasi administrator.</p>
          </>
        )}
      </div>

      {error && <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl p-3">{error}</div>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3.5 rounded-xl bg-brand hover:bg-brand-hover text-black font-semibold text-sm transition flex items-center justify-center gap-2 disabled:opacity-60"
      >
        <Send className="w-4 h-4" />
        {submitting ? "Mengirim..." : "Kirim Permintaan Booking"}
      </button>
    </form>
  );
}
