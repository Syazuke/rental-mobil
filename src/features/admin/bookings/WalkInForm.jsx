"use client";

import { useState } from "react";
import { useRental } from "@/context/RentalContext";
import { api } from "@/lib/utils/api";
import { calcDays, formatTarif } from "@/lib/utils/format";
import { computeBookingPrice } from "@/lib/domain/pricing";

const FIELD = "bg-elevated border border-line rounded-lg px-3 py-2 text-sm text-ink placeholder:text-ink-subtle min-w-0";
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
const empty = () => ({ customer_name: "", phone_number: "", unit_id: "", start_date: today(), end_date: today(), driver: false, paid: "", method: "Tunai" });

export default function WalkInForm({ onSaved }) {
  const { units, business, reload, showToast } = useRental();
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const unit = units.find((u) => u.unit_id === form.unit_id);
  const days = form.end_date >= form.start_date ? calcDays(form.start_date, form.end_date) : 0;
  const pricing = computeBookingPrice({
    unit: unit || {},
    tariffs: business,
    durationUnit: "day",
    durationValue: days > 0 ? days : 1,
    addon: form.driver ? "driver" : "none",
  });

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    let id;
    try {
      const { booking } = await api("/api/bookings", "POST", { ...form, start_time: "08:00", end_time: "17:00", service_addon: form.driver ? "driver" : "none", pickup_location: "Di tempat", return_location: "Di tempat", notes: "Pesanan di tempat" });
      id = booking.booking_id;
      await api(`/api/bookings/${id}`, "PATCH", { status: "Confirmed" });
      const paid = Number(form.paid);
      if (paid > 0) {
        await api("/api/admin/finance", "POST", { trx_date: today(), category: booking.estimated_price > 0 && paid >= booking.estimated_price ? "Pelunasan" : "DP", booking_id: id, method: form.method, amount: paid, description: "Bayar di tempat" });
      }
      showToast(`Pesanan ${id} tersimpan.`);
      setForm(empty());
    } catch (err) {
      showToast(id ? `Booking ${id} sudah dibuat, tetapi belum selesai: ${err.message} Cek Manajemen Booking.` : err.message, "error");
      if (id) setForm(empty());
    } finally {
      await reload();
      await onSaved();
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="bg-surface border border-line rounded-2xl p-4 grid sm:grid-cols-2 xl:grid-cols-4 gap-3 text-ink card-shadow">
      <h2 className="font-bold sm:col-span-2 xl:col-span-4">Pesanan di Tempat</h2>
      <input required placeholder="Nama penyewa" value={form.customer_name} onChange={set("customer_name")} className={FIELD} />
      <input required placeholder="No. WhatsApp (08...)" value={form.phone_number} onChange={set("phone_number")} className={FIELD} />
      <select required value={form.unit_id} onChange={set("unit_id")} className={FIELD}>
        <option value="">Pilih unit</option>
        {units.filter((u) => u.active).map((u) => <option key={u.unit_id} value={u.unit_id}>{u.unit_name} · {formatTarif(u.price)}</option>)}
      </select>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.driver} onChange={(e) => setForm({ ...form, driver: e.target.checked })} /> Pakai supir</label>
      <label className="grid gap-1 text-xs text-ink-muted">Mulai<input type="date" required value={form.start_date} onChange={set("start_date")} className={FIELD} /></label>
      <label className="grid gap-1 text-xs text-ink-muted">Kembali<input type="date" required min={form.start_date} value={form.end_date} onChange={set("end_date")} className={FIELD} /></label>
      <label className="grid gap-1 text-xs text-ink-muted">Dibayar sekarang (Rp)<input type="number" min="0" value={form.paid} onChange={set("paid")} className={FIELD} /></label>
      <label className="grid gap-1 text-xs text-ink-muted">Metode<select value={form.method} onChange={set("method")} className={FIELD}><option>Tunai</option><option>Transfer</option></select></label>
      <div className="text-sm self-center">Total: <b className="text-brand-text">{formatTarif(pricing.total)}</b> ({days} hari)</div>
      <button disabled={saving} className="bg-brand hover:bg-brand-hover text-brand-fg font-bold rounded-lg px-4 py-2 text-sm disabled:opacity-50 cursor-pointer">Simpan pesanan</button>
    </form>
  );
}
