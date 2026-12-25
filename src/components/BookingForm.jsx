"use client";

import { useMemo, useState } from "react";
import { Send } from "lucide-react";
import { calcDays, formatRupiah, todayISO, priceLabel } from "@/lib/format";
import { DEFAULT_PICKUP_LOCATION } from "@/lib/constants";
import { DEFAULT_SERVICE_PACKAGE, SERVICES, getServiceLabel } from "@/lib/services";
import { useRental } from "@/context/RentalContext";
import { isSupabaseConfigured, supabase } from "@/lib/supabaseClient";
import BookingSuccess from "@/components/BookingSuccess";

const ADDON_FEES = { delivery: 75000, driverDaily: 150000 };
const PHONE_PATTERN = /^(\+62|62|0)8[1-9][0-9]{6,11}$/;
const BOOKING_ID_PREFIX = "BK-2026-";

export default function BookingForm({ defaultUnitId, prefill = {}, onDone }) {
  const { business, units, bookings, addBooking } = useRental();
  const activeUnits = useMemo(() => units.filter((u) => u.active), [units]);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [unitId, setUnitId] = useState(defaultUnitId || activeUnits[0]?.unit_id || "UNT-001");
  const [startDate, setStartDate] = useState(prefill.start || todayISO(1));
  const [endDate, setEndDate] = useState(prefill.end || todayISO(3));
  const [pickupLocation, setPickupLocation] = useState(prefill.pickup || DEFAULT_PICKUP_LOCATION);
  const [servicePackage, setServicePackage] = useState(prefill.service || DEFAULT_SERVICE_PACKAGE);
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
  const addonFee =
    addon === "delivery"
      ? ADDON_FEES.delivery
      : addon === "driver" && selectedUnit?.service_type !== "Dengan Supir"
      ? ADDON_FEES.driverDaily * duration
      : 0;
  const totalEstimate = selectedUnit ? selectedUnit.price * duration + addonFee : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const cleanPhone = phone.replace(/[^0-9+]/g, "");
    if (name.trim().length < 2) {
      setError("Nama lengkap minimal 2 karakter.");
      return;
    }
    if (!PHONE_PATTERN.test(cleanPhone)) {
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
    const bookingId = `${BOOKING_ID_PREFIX}${String(bookings.length + 1).padStart(3, "0")}`;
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
      service_package: servicePackage,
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
          notes: [`Layanan: ${getServiceLabel(bookingPayload.service_package)}`, bookingPayload.notes].filter(Boolean).join("\n"),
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
    return <BookingSuccess submitted={submitted} selectedUnit={selectedUnit} business={business} onDone={onDone} />;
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

      <div>
        <label className="text-xs font-semibold text-zinc-300 mb-1 block">Jenis Layanan *</label>
        <select value={servicePackage} onChange={(e) => setServicePackage(e.target.value)} required className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm focus:ring-2 focus:ring-brand/30 focus:outline-none">
          {SERVICES.map((service) => (
            <option key={service.id} value={service.id}>
              {service.label}
            </option>
          ))}
        </select>
        <p className="text-[11px] text-zinc-400 mt-1">Biaya layanan tertentu akan dikonfirmasi admin melalui WhatsApp.</p>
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
            <option value="none">Tanpa Tambahan (Rp 0)</option>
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
