"use client";

import { useState } from "react";
import { useRental } from "@/context/RentalContext";
import { garageStatus } from "@/lib/domain/garage";
import { findFleetConflict } from "@/lib/domain/guards";
import { api } from "@/lib/utils/api";
import { addDaysISO, addMonthsISO, addYearsISO, billedDays, calcHours, calendarMonthsBetween, calendarYearsBetween, formatTarif, nowDateTimeLocal } from "@/lib/utils/format";
import { computeBookingPrice, durationPeriod, MIN_RENTAL_HOURS, normalizeDurationUnit } from "@/lib/domain/pricing";

const FIELD = "bg-elevated border border-line rounded-lg px-3 py-2 text-sm text-ink placeholder:text-ink-subtle min-w-0";
const PACKAGES = { "Lepas Kunci": "lepas-kunci", "Dengan Sopir": "sopir", "Drop Bandara/Stasiun": "drop-bandara-stasiun", "Paket Tour": "paket-tour", Ziarah: "ziarah", "Acara Keluarga": "acara-keluarga", "Wedding Car": "wedding-car" };
const DURATION_OPTIONS = [["day", "Per Hari"], ["hour", "Per Jam"], ["month", "Per Bulan"], ["year", "Per Tahun"]];
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
const clock = () => nowDateTimeLocal().slice(11, 16);
const empty = () => ({ start_time: clock(), end_time: clock(),  customer_name: "", phone_number: "", unit_id: "", start_date: today(), end_date: addDaysISO(today(), 1), duration_unit: "day", driver: false, source: "Datang langsung", source_detail: "", service: "Lepas Kunci", price: "", paid: "", method: "Tunai" });

export default function WalkInForm({ onSaved }) {
  const { units, bookings, business, reload, showToast } = useRental();
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const unit = units.find((u) => u.unit_id === form.unit_id);
  const kind = normalizeDurationUnit(form.duration_unit);
  const isHourly = kind === "hour";
  const days = form.end_date >= form.start_date ? billedDays(form.start_date, form.start_time, form.end_date, form.end_time) : 0;
  const elapsedHours = form.end_date >= form.start_date
    ? calcHours(`${form.start_date}T${form.start_time}`, `${form.end_date}T${form.end_time}`)
    : 0;
  const packageUnits = kind === "month"
    ? calendarMonthsBetween(form.start_date, form.end_date)
    : kind === "year"
      ? calendarYearsBetween(form.start_date, form.end_date)
      : 0;
  const durationValue = isHourly ? elapsedHours : kind === "day" ? days : packageUnits;
  const durationPeriodLabel = durationPeriod(kind);
  const pricing = computeBookingPrice({
    unit: unit || {},
    tariffs: business,
    durationUnit: kind,
    durationValue: durationValue > 0 ? durationValue : 1,
    durationDays: billedDays(form.start_date, form.start_time, form.end_date, form.end_time),
    addon: form.driver ? "driver" : "none",
  });

  const garage = unit ? garageStatus(bookings, { unit_id: form.unit_id, start_date: form.start_date, start_time: form.start_time, end_date: form.end_date, end_time: form.end_time }, unit).warning : "";

  const full = unit && findFleetConflict(bookings, { unit_id: form.unit_id, start_date: form.start_date, start_time: form.start_time, end_date: form.end_date, end_time: form.end_time }, unit);

  const manual = form.service !== "Lepas Kunci" && form.service !== "Dengan Sopir";
  const needsPrice = manual || !pricing.total;

  function changeStartDate(e) {
    const nextStart = e.target.value;
    let nextEnd = form.end_date;
    if (kind === "month") nextEnd = addMonthsISO(nextStart, Math.max(1, packageUnits || 1));
    else if (kind === "year") nextEnd = addYearsISO(nextStart, Math.max(1, packageUnits || 1));
    setForm({ ...form, start_date: nextStart, end_date: nextEnd });
  }

  function pickService(e) {
    const service = e.target.value;
    setForm({ ...form, service, driver: service !== "Lepas Kunci", price: "" });
  }

  async function submit(e) {
    e.preventDefault();
    const total = needsPrice ? Number(form.price) : pricing.total;
    if (Number(form.paid) > total) return showToast("Dibayar sekarang melebihi total sewa.", "error");
    if (isHourly && durationValue < MIN_RENTAL_HOURS) return showToast(`Durasi sewa minimal ${MIN_RENTAL_HOURS} jam.`, "error");
    if (kind === "month" && packageUnits < 1) return showToast("Pilih tanggal kembali minimal 1 bulan penuh.", "error");
    if (kind === "year" && packageUnits < 1) return showToast("Pilih tanggal kembali minimal 1 tahun penuh.", "error");
    if (full && !window.confirm("Semua mobil sendiri terpakai di jadwal ini.\nSimpan dan konfirmasi memakai unit rekanan?")) return;
    if (!full && garage && !window.confirm(`${garage}\nTetap simpan dan konfirmasi memakai unit sendiri?`)) return;
    setSaving(true);
    let id;
    const body = {
      ...form,
      duration_unit: kind,
      duration_value: durationValue,
      duration: days,
      ...(isHourly ? { start_datetime: `${form.start_date}T${form.start_time}`, end_datetime: `${form.end_date}T${form.end_time}` } : {}),
      service_package: PACKAGES[form.service],
      service_addon: form.driver ? "driver" : "none",
      pickup_location: "Di tempat",
      return_location: "Di tempat",
      notes: `Layanan: ${form.service}. Pesanan di tempat`,
      manual_price: needsPrice ? Number(form.price) : undefined,
    };
    try {
      const { booking } = await api("/api/bookings", "POST", body).catch((err) => {
        if (err.message.startsWith("Pesanan yang sama") && window.confirm(`${err.message}\nBuat pesanan kedua? Tekan OK hanya bila penyewa memang memesan dua kendaraan.`)) return api("/api/bookings", "POST", { ...body, allow_duplicate: true });
        throw err;
      });
      id = booking.booking_id;
      await api(`/api/bookings/${id}`, "PATCH", { status: "Confirmed", unit_source: full ? "partner" : "own" });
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
        {units.filter((u) => u.active).map((u) => <option key={u.unit_id} value={u.unit_id}>{u.unit_name} · {formatTarif(u.hourly_price)}/jam · {formatTarif(u.price)}/hari{u.monthly_price > 0 ? ` · ${formatTarif(u.monthly_price)}/bulan` : ""}{u.yearly_price > 0 ? ` · ${formatTarif(u.yearly_price)}/tahun` : ""}</option>)}
      </select>
      {garage && <p className="text-xs font-bold text-danger-text sm:col-span-2 xl:col-span-4">{garage}</p>}
      <input required placeholder="Dari siapa / dari mana" value={form.source_detail} onChange={set("source_detail")} className={FIELD} />
      <select value={form.source} onChange={set("source")} className={FIELD}>{["Datang langsung", "Langganan", "Pegawai", "Rekanan"].map((s) => <option key={s}>{s}</option>)}</select>
      <label className="grid gap-1 text-xs text-ink-muted">Tipe Waktu<select value={kind} onChange={(e) => { const next = e.target.value; setForm({ ...form, duration_unit: next, end_date: next === "day" || next === "hour" ? form.end_date : next === "month" ? addMonthsISO(form.start_date, 1) : addYearsISO(form.start_date, 1) }); }} className={FIELD}>{DURATION_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label className="grid gap-1 text-xs text-ink-muted">Layanan<select value={form.service} onChange={pickService} className={FIELD}>{Object.keys(PACKAGES).map((s) => <option key={s}>{s}</option>)}</select></label>
      {needsPrice && <label className="grid gap-1 text-xs text-ink-muted">Harga kesepakatan (Rp)<input type="number" required min="1" value={form.price} onChange={set("price")} className={FIELD} /></label>}
      <label className="grid gap-1 text-xs text-ink-muted">Mulai<input type="date" required value={form.start_date} onChange={changeStartDate} className={FIELD} /></label>
      <label className="grid gap-1 text-xs text-ink-muted">Jam mulai<input type="time" required value={form.start_time} onChange={set("start_time")} className={FIELD} /></label>
      <label className="grid gap-1 text-xs text-ink-muted">Kembali<input type="date" required min={form.start_date} value={form.end_date} onChange={set("end_date")} className={FIELD} /></label>
      <label className="grid gap-1 text-xs text-ink-muted">Jam kembali<input type="time" required value={form.end_time} onChange={set("end_time")} className={FIELD} /></label>
      <label className="grid gap-1 text-xs text-ink-muted">Dibayar sekarang (Rp)<input type="number" min="0" value={form.paid} onChange={set("paid")} className={FIELD} /></label>
      <label className="grid gap-1 text-xs text-ink-muted">Metode<select value={form.method} onChange={set("method")} className={FIELD}><option>Tunai</option><option>Transfer</option></select></label>
      <div className="text-sm self-center">Total: <b className="text-brand-text">{formatTarif(needsPrice ? Number(form.price) : pricing.total)}</b> ({durationValue > 0 ? durationValue : 0} {durationPeriodLabel})</div>
      <button disabled={saving} className="bg-brand hover:bg-brand-hover text-brand-fg font-bold rounded-lg px-4 py-2 text-sm disabled:opacity-50 cursor-pointer">Simpan pesanan</button>
    </form>
  );
}
