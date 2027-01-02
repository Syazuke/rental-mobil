"use client";

import { useEffect, useRef, useState } from "react";
import { useRental } from "@/context/RentalContext";
import { garageStatus } from "@/lib/domain/garage";
import { findFleetConflict } from "@/lib/domain/guards";
import { api } from "@/lib/utils/api";
import { addDaysISO, addMonthsISO, addYearsISO, billedDays, calcHours, calendarMonthsBetween, calendarYearsBetween, formatTarif, nowDateTimeLocal } from "@/lib/utils/format";
import { computeBookingPrice, durationPeriod, MIN_RENTAL_HOURS, normalizeDurationUnit } from "@/lib/domain/pricing";
import { autofill } from "@/lib/domain/autofill";
import { INPUT, Section } from "../components/formParts";
import UnitPicker from "../components/UnitPicker";
import CustomerStatus from "../customers/CustomerStatus";
import useRenterLookup from "../customers/useRenterLookup";
import RenterHistory from "./RenterHistory";
import { PACKAGES, repeatFields } from "./pesanLagi";

const DURATION_OPTIONS = [["day", "Per Hari"], ["hour", "Per Jam"], ["month", "Per Bulan"], ["year", "Per Tahun"]];
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
const clock = () => nowDateTimeLocal().slice(11, 16);
const empty = () => ({ start_time: clock(), end_time: clock(),  nik: "", customer_name: "", phone_number: "", address: "", address_ktp: "", unit_id: "", start_date: today(), end_date: addDaysISO(today(), 1), duration_unit: "day", driver: false, source: "Datang langsung", source_detail: "", service: "Lepas Kunci", price: "", paid: "", method: "Tunai" });

export default function WalkInForm({ onSaved, prefill }) {
  const { units, bookings, business, reload, showToast } = useRental();
  const [form, setForm] = useState(() => ({ ...empty(), ...prefill }));
  const [sameAddress, setSameAddress] = useState(true);
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const lookup = useRenterLookup(form.nik, form.phone_number);
  const filled = useRef({});
  const activeUnits = units.filter((u) => u.active);

  useEffect(() => {
    if (!lookup.ready) return;
    const profile = lookup.full ? lookup.result?.profile : null;
    // Diambil di luar updater: React bisa memanggil updater dua kali.
    const previous = filled.current;
    setForm((current) => {
      const { changes, filled: next } = autofill(current, profile, previous);
      filled.current = next;
      return Object.keys(changes).length ? { ...current, ...changes } : current;
    });
    if (profile?.address_ktp && profile.address_ktp !== profile.address) setSameAddress(false);
  }, [lookup.full, lookup.ready, lookup.result?.profile]);

  function repeat(item) {
    const next = repeatFields(item);
    if (!activeUnits.some((u) => u.unit_id === next.unit_id)) {
      showToast(`${item.unit_name} sudah tidak aktif. Pilih unit lain.`, "error");
      next.unit_id = "";
    }
    setForm((current) => ({ ...current, ...next, price: "" }));
  }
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
    const partnerName = full ? window.prompt("Semua mobil sendiri terpakai di jadwal ini.\nSimpan memakai unit rekanan. Nama rekan:")?.trim() : "";
    if (full && !partnerName) return;
    if (!full && garage && !window.confirm(`${garage}\nTetap simpan dan konfirmasi memakai unit sendiri?`)) return;
    setSaving(true);
    const body = {
      ...form,
      address_ktp: sameAddress ? form.address : form.address_ktp,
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
      // Pesanan, konfirmasi, dan pembayaran disimpan sekaligus: berhasil semua atau batal semua.
      confirm: { unit_source: full ? "partner" : "own", partner_name: partnerName, paid: Number(form.paid) || 0, method: form.method },
    };
    try {
      await api("/api/bookings", "POST", body).catch((err) => {
        if (err.message.startsWith("Pesanan yang sama") && window.confirm(`Pesanan yang sama sudah ada untuk ${form.customer_name}.\nBuat pesanan kedua? Tekan OK hanya bila penyewa memang memesan dua kendaraan.`)) return api("/api/bookings", "POST", { ...body, allow_duplicate: true });
        throw err;
      });
      showToast(`Pesanan ${form.customer_name} tersimpan.`);
      filled.current = {};
      setForm(empty());
      setSameAddress(true);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      await reload();
      await onSaved?.();
      setSaving(false);
    }
  }

  const field = (key, label, props = {}) => (
    <label className={props.wide ? "sm:col-span-2" : undefined}>
      {label}
      <input {...props} wide={undefined} value={form[key]} onChange={props.onChange || set(key)} className={INPUT} />
    </label>
  );

  return (
    <form onSubmit={submit} className="bg-surface border border-line rounded-2xl p-4 space-y-5 text-sm text-ink-muted card-shadow">
      <h2 className="font-bold text-base text-ink">Pesanan di Tempat</h2>

      <Section title="1. Pelanggan">
        {field("nik", "NIK (16 digit, cocokkan dengan KTP)", { required: true, inputMode: "numeric", maxLength: 16, pattern: "\\d{16}", title: "NIK harus 16 digit angka", onChange: (e) => setForm({ ...form, nik: e.target.value.replace(/\D/g, "") }) })}
        {field("customer_name", "Nama penyewa", { required: true, maxLength: 100 })}
        {field("phone_number", "No. WhatsApp", { required: true, inputMode: "tel", maxLength: 20, placeholder: "08..." })}
        {field("address", "Alamat tinggal", { maxLength: 255 })}
        <label>
          Alamat KTP
          <input maxLength={255} disabled={sameAddress} value={sameAddress ? form.address : form.address_ktp} onChange={set("address_ktp")} className={INPUT} />
        </label>
        <label className="flex items-center gap-2 self-end py-2.5">
          <input type="checkbox" checked={sameAddress} onChange={(e) => setSameAddress(e.target.checked)} />
          Sama dengan alamat tinggal
        </label>
        <label>Sumber pelanggan<select value={form.source} onChange={set("source")} className={INPUT}>{["Datang langsung", "Langganan", "Pegawai", "Rekanan"].map((s) => <option key={s}>{s}</option>)}</select></label>
        {field("source_detail", "Dari siapa / dari mana", { required: true })}
      </Section>

      <CustomerStatus lookup={lookup} name={form.customer_name} />
      {lookup.result && <RenterHistory items={lookup.result.history} onRepeat={repeat} />}

      <Section title="2. Kendaraan">
        <div>Unit<UnitPicker units={activeUnits} value={form.unit_id} onChange={(unit_id) => setForm((current) => ({ ...current, unit_id }))} /></div>
        <label>Layanan<select value={form.service} onChange={pickService} className={INPUT}>{Object.keys(PACKAGES).map((s) => <option key={s}>{s}</option>)}</select></label>
        {unit && <p className="sm:col-span-2">{unit.hourly_price > 0 ? `${formatTarif(unit.hourly_price)}/jam · ` : ""}{formatTarif(unit.price)}/hari{unit.monthly_price > 0 ? ` · ${formatTarif(unit.monthly_price)}/bulan` : ""}{unit.yearly_price > 0 ? ` · ${formatTarif(unit.yearly_price)}/tahun` : ""}</p>}
        {garage && <p className="font-bold text-danger-text sm:col-span-2">{garage}</p>}
      </Section>

      <Section title="3. Waktu dan biaya">
        <label>Tipe waktu<select value={kind} onChange={(e) => { const next = e.target.value; setForm({ ...form, duration_unit: next, end_date: next === "day" || next === "hour" ? form.end_date : next === "month" ? addMonthsISO(form.start_date, 1) : addYearsISO(form.start_date, 1) }); }} className={INPUT}>{DURATION_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        {needsPrice ? field("price", "Harga kesepakatan (Rp)", { type: "number", required: true, min: 1 }) : <div />}
        {field("start_date", "Tanggal mulai", { type: "date", required: true, onChange: changeStartDate })}
        {field("start_time", "Jam mulai", { type: "time", required: true })}
        {field("end_date", "Tanggal kembali", { type: "date", required: true, min: form.start_date })}
        {field("end_time", "Jam kembali", { type: "time", required: true })}
        {field("paid", "Dibayar sekarang (Rp)", { type: "number", min: 0 })}
        <label>Metode<select value={form.method} onChange={set("method")} className={INPUT}><option>Tunai</option><option>Transfer</option></select></label>
      </Section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-ink">Total: <b className="text-brand-text text-lg">{formatTarif(needsPrice ? Number(form.price) : pricing.total)}</b> ({durationValue > 0 ? durationValue : 0} {durationPeriodLabel})</div>
        <button disabled={saving} className="bg-brand hover:bg-brand-hover text-brand-fg font-bold rounded-lg px-5 py-2.5 text-sm disabled:opacity-50 cursor-pointer">Simpan pesanan</button>
      </div>
    </form>
  );
}