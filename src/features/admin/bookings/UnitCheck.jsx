"use client";

import { useState } from "react";
import { useRental } from "@/context/RentalContext";
import { PARTS, readCheck } from "@/lib/domain/unitCheck";
import { api } from "@/lib/utils/api";

const TITLE = { belum: "Unit belum dicek", aman: "Sudah dicek: aman", rusak: "Sudah dicek: ada kerusakan" };

export default function UnitCheck({ booking }) {
  const { reload, showToast } = useRental();
  const saved = readCheck(booking.damage_note || "");
  const [damaged, setDamaged] = useState(saved.status === "rusak");
  const [parts, setParts] = useState(saved.parts);
  const [detail, setDetail] = useState(saved.detail);
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    try {
      await api(`/api/bookings/${encodeURIComponent(booking.booking_id)}/check`, "PUT", { damaged, parts, detail });
      await reload();
      showToast("Hasil cek unit tersimpan.");
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setBusy(false);
    }
  }

  const choice = (value, label) => (
    <button type="button" aria-pressed={damaged === value} onClick={() => setDamaged(value)} className={`flex-1 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${damaged === value ? "bg-brand text-brand-fg border-brand" : "border-line text-ink"}`}>{label}</button>
  );

  return (
    <fieldset className="p-4 rounded-2xl border border-line space-y-3 text-xs text-ink-muted">
      <legend className="px-1 text-sm font-bold text-ink">Cek unit: {TITLE[saved.status]}</legend>
      <div className="flex gap-2">{choice(false, "Tidak ada kerusakan")}{choice(true, "Ada kerusakan")}</div>
      {damaged && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {PARTS.map((p) => (
              <label key={p} className="flex items-center gap-2">
                <input type="checkbox" checked={parts.includes(p)} onChange={() => setParts(parts.includes(p) ? parts.filter((x) => x !== p) : [...parts, p])} />
                {p}
              </label>
            ))}
          </div>
          <label className="block">
            Keterangan
            <textarea rows={2} maxLength={300} value={detail} onChange={(e) => setDetail(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-lg bg-elevated border border-line text-ink text-sm" />
          </label>
          <p>Biaya ke penyewa diisi di menu Tagihan.</p>
        </>
      )}
      <button type="button" disabled={busy} onClick={save} className="px-4 py-2 rounded-lg bg-brand text-brand-fg font-semibold cursor-pointer disabled:opacity-50">Simpan hasil cek</button>
    </fieldset>
  );
}
