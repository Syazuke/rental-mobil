"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { PRESET_IMAGES, buildUnitPayload, getUnitFormValues } from "./adminConfig";

export default function UnitFormModal({ unit, categories, onSave, onClose }) {
  const [form, setForm] = useState(() => getUnitFormValues(unit, categories));

  const updateField = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  function handleSubmit(e) {
    e.preventDefault();
    onSave(buildUnitPayload(form), unit?.unit_id || null);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-surface border border-brand/20 rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-surface border-b border-white/10 px-6 py-4 flex items-center justify-between rounded-t-3xl">
          <h3 className="font-bold text-lg text-zinc-100">{unit ? "Edit Data Unit" : "Tambah Unit Baru"}</h3>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-elevated hover:bg-white/10 flex items-center justify-center"><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Nama Unit *</label><input required value={form.name} onChange={updateField("name")} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm" /></div>
            <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Kategori *</label><select value={form.categoryId} onChange={updateField("categoryId")} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm">{categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.category_name}</option>)}</select></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Harga per Hari (Rp) *</label><input type="number" min={50000} step={10000} required value={form.price} onChange={updateField("price")} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm" /></div>
            <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Status Ketersediaan</label><select value={form.status} onChange={updateField("status")} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm"><option value="available">Tersedia</option><option value="rented">Disewa</option><option value="maintenance">Perawatan</option></select></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Transmisi</label><select value={form.transmission} onChange={updateField("transmission")} className="w-full px-3 py-2 rounded-xl bg-elevated border border-white/10 text-sm"><option value="Otomatis">Otomatis</option><option value="Manual">Manual</option></select></div>
            <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Bahan Bakar</label><input value={form.fuel} onChange={updateField("fuel")} className="w-full px-3 py-2 rounded-xl bg-elevated border border-white/10 text-sm" /></div>
            <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Kursi</label><input type="number" min={2} max={15} value={form.seats} onChange={updateField("seats")} className="w-full px-3 py-2 rounded-xl bg-elevated border border-white/10 text-sm" /></div>
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-300 mb-1 block">Foto Studio Preset</label>
            <select value={form.image} onChange={updateField("image")} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm">
              {PRESET_IMAGES.map((preset) => <option key={preset.value} value={preset.value}>{preset.label}</option>)}
            </select>
          </div>
          <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Deskripsi</label><textarea rows={2} value={form.description} onChange={updateField("description")} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm" /></div>
          <button type="submit" className="w-full py-3 rounded-xl bg-brand hover:bg-brand-hover text-black font-semibold text-sm">Simpan Data Unit</button>
        </form>
      </div>
    </div>
  );
}
