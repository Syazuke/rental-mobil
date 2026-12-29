"use client";

import { useState } from "react";
import { useRental } from "@/context/RentalContext";
import { api } from "@/lib/utils/api";
import { printInvoice } from "@/lib/domain/invoice";
import { isRunning, lateHours } from "@/lib/domain/rental";

const FIELDS = [
  ["start_time", "Jam mulai", "time"],
  ["end_date", "Tanggal kembali (ubah untuk perpanjang)", "date"],
  ["end_time", "Jam kembali", "time"],
  ["estimated_price", "Total biaya (Rp)", "number"],
  ["nik", "NIK (cocokkan dengan KTP asli)", "text"],
  ["address", "Alamat", "text"],
  ["plate_number", "Plat nomor atau no. rangka (isi salah satu)", "text"],
  ["source_detail", "Asal pelanggan (dari siapa / dari mana)", "text"],
  ["damage_note", "Kerusakan saat kembali (biaya ke penyewa: isi di Denda)", "text"],
  ["driver_name", "Sopir", "text"],
];
const INPUT = "w-full mt-1 px-3 py-2 rounded-lg bg-elevated border border-line text-ink";

export default function RentalPanel({ booking, unitName, business }) {
  const { reload, showToast } = useRental();
  const [form, setForm] = useState(booking);
  const [dirty, setDirty] = useState(false);
  const late = lateHours(booking);
  const closed = ["Rejected", "Cancelled"].includes(booking.booking_status);
  if (closed) return null;

  const set = (key, value) => {
    setForm({ ...form, [key]: value });
    setDirty(true);
  };

  async function save(start = false) {
    try {
      await api(`/api/bookings/${encodeURIComponent(booking.booking_id)}/detail`, "PATCH", { ...form, start });
      await reload();
      setDirty(false);
      showToast(start ? "Sewa sedang berjalan." : "Data sewa disimpan.");
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  function invoice() {
    if (dirty) return showToast("Simpan perubahan sebelum mencetak invoice.", "error");
    if (!printInvoice(booking, unitName, business)) showToast("Izinkan pop-up untuk mencetak invoice.", "error");
  }

  return (
    <div className="p-4 rounded-xl border border-line space-y-3 text-xs text-ink-muted">
      {late > 0 && (
        <div className="text-red-400 font-semibold">
          Terlambat {late} jam: {late >= 6 ? "kena denda (nominal ditentukan owner)" : "belum kena denda"}
        </div>
      )}
      {booking.plate_number && <div>Mobil: {booking.plate_number} · No. rangka: {booking.chassis || "belum diisi"}</div>}
      <div className="grid sm:grid-cols-2 gap-3">
        {FIELDS.map(([key, label, type]) => (
          <label key={key}>
            {label}
            <input type={type} value={form[key] ?? ""} onChange={(e) => set(key, e.target.value)} className={INPUT} />
          </label>
        ))}
        <label>
          Sumber pelanggan
          <select value={form.source || ""} onChange={(e) => set("source", e.target.value)} className={INPUT}>
            {["", "Website", "Datang langsung", "Langganan", "Pegawai", "Rekanan"].map((s) => <option key={s} value={s}>{s || "Pilih"}</option>)}
          </select>
        </label>
        <label>
          Paket
          <select value={form.package_hours} onChange={(e) => set("package_hours", e.target.value)} className={INPUT}>
            <option value={12}>12 jam</option>
            <option value={24}>24 jam</option>
          </select>
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => save()} className="px-4 py-2 rounded-lg bg-brand text-brand-fg font-semibold">Simpan</button>
        {booking.booking_status === "Confirmed" && !isRunning(booking) && (
          <button onClick={() => save(true)} className="px-4 py-2 rounded-lg bg-sky-600 text-white font-semibold">Mulai Sewa</button>
        )}
        <button onClick={invoice} className="px-4 py-2 rounded-lg border border-line text-ink-secondary">Invoice PDF</button>
      </div>
    </div>
  );
}
