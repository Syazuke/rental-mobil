"use client";

import { hasFullAccess } from "@/lib/domain/roles";
import { useEffect, useRef, useState } from "react";
import { useRental } from "@/context/RentalContext";
import { api } from "@/lib/utils/api";
import RenterHistory from "@/features/admin/bookings/RenterHistory";
import CustomerStatus from "@/features/admin/customers/CustomerStatus";
import useRenterLookup from "@/features/admin/customers/useRenterLookup";
import { autofill } from "@/lib/domain/autofill";
import { INPUT, Section } from "./formParts";
import { handoverChecks } from "@/lib/domain/handover";
import { downloadInvoice } from "@/lib/domain/invoice";
import { isRunning, lateHours } from "@/lib/domain/rental";
import { lateFee, lateFeeText } from "@/lib/domain/lateFee";
import { normalizeDurationUnit } from "@/lib/domain/pricing";
import { addDaysISO, addHoursDateTime, addMonthsISO, addYearsISO, formatLate, formatRupiah } from "@/lib/utils/format";

const SOURCES = ["Website", "Datang langsung", "Langganan", "Pegawai", "Rekanan"];

// Isian yang belum disimpan, per booking. Tetap ada walau detail ditutup; hilang bila halaman dimuat ulang.
const drafts = new Map();
const detailUrl = (id) => `/api/bookings/${encodeURIComponent(id)}/detail`;

// Dipanggil sebelum status diubah, supaya isian admin tidak terbuang.
export async function saveDraft(booking) {
  const edits = drafts.get(booking.booking_id);
  if (!edits) return false;
  await api(detailUrl(booking.booking_id), "PATCH", { ...edits, version: booking.history?.length });
  drafts.delete(booking.booking_id);
  return true;
}

export default function RentalPanel({ booking, unitName, business, vehicles = [], unit, now }) {
  const { reload, showToast } = useRental();
  // Hanya kolom yang diubah admin; sisanya selalu mengikuti data terbaru.
  const [edits, setEdits] = useState(() => drafts.get(booking.booking_id) ?? {});
  const [owner, setOwner] = useState(false);
  const [busy, setBusy] = useState(false);
  const [personal, setPersonal] = useState(null);
  const [checks, setChecks] = useState({});
  // null = belum dipilih admin, ikuti data tersimpan.
  const [sameChoice, setSameChoice] = useState(null);
  const full = { ...booking, ...personal };
  const form = { ...full, ...edits };
  const dirty = Object.keys(edits).length > 0;
  const url = detailUrl(booking.booking_id);
  const lookup = useRenterLookup(form.nik, form.phone_number, booking.booking_id);
  const filled = useRef({});

  // Hanya saat admin mengetik NIK; data yang sudah tersimpan tidak diubah sendiri.
  useEffect(() => {
    if (!lookup.ready || edits.nik === undefined) return;
    const { changes, filled: next } = autofill(form, lookup.full ? lookup.result?.profile : null, filled.current);
    filled.current = next;
    for (const [key, value] of Object.entries(changes)) set(key, value);
  }, [lookup.full, lookup.ready, lookup.result?.profile, edits.nik !== undefined]);

  useEffect(() => {
    api(url).then(setPersonal).catch((err) => showToast(err.message, "error"));
  }, [url, booking.history?.length]);

  useEffect(() => {
    api("/api/auth/me").then((me) => setOwner(hasFullAccess(me.role))).catch((e) => showToast(e.message, "error"));
  }, []);

  if (["Rejected", "Cancelled"].includes(booking.booking_status)) return null;

  if (!personal) return <div className="p-4 text-xs text-ink-muted">Memuat data sewa...</div>;

  const running = isRunning(booking);
  const done = booking.booking_status === "Completed";
  const late = lateHours(booking, now);
  const penalty = lateFee(booking, unit, now);
  const locked = done && !owner;
  const needsDriver = booking.service_addon === "driver";
  const sameAddress = sameChoice ?? Boolean(form.address && form.address === form.address_ktp);
  const requiredChecks = handoverChecks(booking);
  const unchecked = requiredChecks.some((c) => !checks[c.key]);
  const missing = [
    !form.nik && "NIK",
    !form.address && "alamat tinggal",
    !form.address_ktp && "alamat KTP",
    !form.source && "sumber pelanggan",
    form.source && form.source !== "Website" && !form.source_detail && "asal pelanggan",
    !form.plate_number && "plat / no. rangka",
    needsDriver && !form.driver_name && "nama sopir",
  ].filter(Boolean);

  const set = (key, value) => {
    const copyToKtp = key === "address" && sameAddress;
    setEdits((current) => {
      const next = { ...current, [key]: value, ...(copyToKtp && { address_ktp: value }) };
      drafts.set(booking.booking_id, next);
      return next;
    });
    // Data yang diubah harus diverifikasi ulang.
    if (key === "nik" || key === "address_ktp" || copyToKtp) setChecks((c) => ({ ...c, nik_ktp: false }));
    if (key === "address") setChecks((c) => ({ ...c, alamat: false }));
  };

  const toggleSameAddress = (checked) => {
    setSameChoice(checked);
    if (checked) set("address_ktp", form.address ?? "");
  };

  const durationUnit = normalizeDurationUnit(booking.duration_unit);
  const extendLabel = {
    hour: "Perpanjang +1 jam",
    day: "Perpanjang +1 hari",
    month: "Perpanjang +1 bulan",
    year: "Perpanjang +1 tahun",
  }[durationUnit];
  const addUnit = () => {
    if (durationUnit === "hour") {
      const next = addHoursDateTime(`${form.end_date}T${form.end_time || "08:00"}`, 1);
      if (!next) return;
      set("end_date", next.slice(0, 10));
      set("end_time", next.slice(11, 16));
      return;
    }
    const currentUnits = Math.max(1, Number(booking.duration_value) || 1);
    const next = durationUnit === "day"
      ? addDaysISO(form.end_date, 1)
      : durationUnit === "month"
        ? addMonthsISO(form.start_date, currentUnits + 1)
        : addYearsISO(form.start_date, currentUnits + 1);
    if (next) set("end_date", next);
  };

  const input = (key, label, props = {}) => (
    <label className={props.wide ? "sm:col-span-2" : undefined}>
      {label}
      <input disabled={props.disabled || (locked && ["driver_name", "start_date", "start_time", "end_date", "end_time"].includes(key))} type={props.type || "text"} list={props.list} inputMode={props.inputMode} maxLength={props.maxLength} value={form[key] ?? ""} onChange={(e) => { props.onEdit?.(); set(key, e.target.value); }} className={INPUT} />
    </label>
  );

  async function save(start = false) {
    setBusy(true);
    const payLater = start && !(booking.paid > 0);
    if (payLater && !window.confirm("Belum ada pembayaran tercatat.\nTekan OK untuk tetap memulai sewa dengan BAYAR DI AKHIR.")) return setBusy(false);
    try {
      await api(url, "PATCH", { ...edits, version: booking.history?.length, start, ...(start && { checks, pay_later: payLater }) });
      setPersonal(await api(url));
      await reload();
      drafts.delete(booking.booking_id);
      setEdits({});
      if (start) setChecks({});
      showToast(start ? "Sewa sedang berjalan." : "Data sewa disimpan.");
    } catch (err) {
      showToast(err.message, "error");
      // Status pembayaran mungkin sudah berubah di perangkat lain.
      if (start || err.status === 409) await reload();
    } finally {
      setBusy(false);
    }
  }

  async function invoice() {
    if (dirty) return showToast("Simpan perubahan sebelum mengunduh invoice.", "error");
    try {
      await downloadInvoice(full, unitName, business);
    } catch {
      showToast("Invoice gagal dibuat. Coba lagi.", "error");
    }
  }

  return (
    <div className="p-4 rounded-2xl border border-line space-y-5 text-sm text-ink-muted">
      {(late > 0 || penalty.hours > 0) && (
        <div className="text-danger-text font-semibold">
          Terlambat {formatLate(booking, now)}: {penalty.hours ? lateFeeText(penalty) : "masih dalam toleransi 1 jam"}
        </div>
      )}

      <Section title="1. Pelanggan">
        {input("nik", "NIK (16 digit, cocokkan dengan KTP)", { inputMode: "numeric", maxLength: 16 })}
        {input("customer_name", "Nama penyewa", { maxLength: 100 })}
        {input("phone_number", "No. WhatsApp", { inputMode: "tel", maxLength: 20 })}
        {input("address", "Alamat tinggal", { maxLength: 255 })}
        {input("address_ktp", "Alamat KTP", { maxLength: 255, disabled: sameAddress, onEdit: () => setSameChoice(false) })}
        <label className="flex items-center gap-2 self-end py-2.5">
          <input type="checkbox" checked={sameAddress} onChange={(e) => toggleSameAddress(e.target.checked)} />
          Sama dengan alamat tinggal
        </label>
        <label>
          Sumber pelanggan
          <select value={form.source || ""} onChange={(e) => set("source", e.target.value)} className={INPUT}>
            <option value="">Pilih sumber</option>
            {SOURCES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        {input("source_detail", "Dari siapa / dari mana")}
      </Section>

      <CustomerStatus lookup={lookup} name={form.customer_name} />
      <RenterHistory items={lookup.result?.history ?? personal.renter_history} />

      <Section title="2. Kendaraan">
        {input("plate_number", "Plat nomor atau no. rangka", { list: `plat-${booking.booking_id}` })}
        <datalist id={`plat-${booking.booking_id}`}>
          {vehicles.map((v) => <option key={v.plate} value={v.plate}>{v.ownership}{v.chassis ? ` · ${v.chassis}` : ""}{Number(v.maintenance) ? " · Di bengkel" : ""}</option>)}
        </datalist>
        {vehicles.some((v) => Number(v.maintenance) && v.plate === form.plate_number.replace(/\s+/g, "").toUpperCase()) && <div className="sm:col-span-2 font-bold text-danger-text">Plat ini sedang di bengkel.</div>}
        {needsDriver && input("driver_name", "Nama sopir")}
        {booking.chassis && <div className="sm:col-span-2">No. rangka: {booking.chassis}</div>}
      </Section>

      <Section title="3. Waktu dan biaya">
        {input("start_date", "Tanggal mulai", { type: "date" })}
        {input("start_time", "Jam mulai", { type: "time" })}
        <label>
          Paket
          <select value={form.package_hours} onChange={(e) => set("package_hours", e.target.value)} className={INPUT}>
            <option value={12}>12 jam</option>
            <option value={24}>24 jam</option>
          </select>
        </label>
        {input("end_date", "Tanggal kembali", { type: "date" })}
        {input("end_time", "Jam kembali", { type: "time" })}
        <button type="button" disabled={locked} onClick={addUnit} className="px-3 py-2 rounded-lg border border-line text-ink font-semibold cursor-pointer">{extendLabel}</button>
        {owner ? (
          <label>
            Total biaya (Rp)
            <input type="number" value={form.estimated_price ?? ""} onChange={(e) => set("estimated_price", e.target.value)} className={INPUT} />
          </label>
        ) : (
          <div>Total biaya (terkunci)<div className="text-lg font-extrabold text-ink">{formatRupiah(booking.estimated_price)}</div>Perpanjangan dihitung otomatis setelah disimpan.</div>
        )}
        <p className="sm:col-span-2">Lewat kurang dari 6 jam tidak menambah hari. Lewat 6 jam atau lebih dihitung 1 hari.</p>
      </Section>

      {running && (
        <Section title="4. Saat kendaraan kembali">
          <label className="sm:col-span-2">
            Kondisi / kerusakan (biaya ke penyewa diisi di menu Tagihan)
            <textarea rows={2} maxLength={500} value={form.damage_note ?? ""} onChange={(e) => set("damage_note", e.target.value)} className={INPUT} />
          </label>
        </Section>
      )}

      {booking.booking_status === "Confirmed" && !running && (
        <fieldset className="space-y-2">
          <legend className="text-sm font-bold text-ink mb-1">4. Verifikasi serah terima (wajib sebelum Mulai Sewa)</legend>
          {requiredChecks.map((c) => (
            <label key={c.key} className="flex items-center gap-2">
              <input type="checkbox" checked={Boolean(checks[c.key])} onChange={(e) => setChecks({ ...checks, [c.key]: e.target.checked })} />
              {c.label}
            </label>
          ))}
        </fieldset>
      )}

      {booking.booking_status === "Confirmed" && !running && missing.length > 0 && (
        <div className="text-brand-text">Lengkapi sebelum mulai sewa: {missing.join(", ")}.</div>
      )}

      <div className="flex flex-wrap gap-2">
        <button disabled={busy || !personal} onClick={() => save()} className="px-4 py-2.5 rounded-lg bg-brand text-brand-fg font-semibold cursor-pointer disabled:opacity-50">{dirty ? "Simpan perubahan" : "Simpan"}</button>
        {booking.booking_status === "Confirmed" && !running && (
          <button disabled={busy || !personal || missing.length > 0 || unchecked} onClick={() => save(true)} className="px-4 py-2.5 rounded-lg bg-info-solid text-white font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">Mulai Sewa</button>
        )}
        <button disabled={!personal} onClick={invoice} className="px-4 py-2.5 rounded-lg border border-line text-ink-secondary cursor-pointer">Unduh Invoice</button>
      </div>
    </div>
  );
}
