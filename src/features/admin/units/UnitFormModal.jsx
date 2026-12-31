"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { PRESET_IMAGES, buildUnitPayload, getUnitFormValues } from "../adminConfig";

const FACILITIES = ["AC Dingin", "AC Double Blower", "Audio Bluetooth", "Charger USB", "Karaoke", "TV", "Kamera Mundur", "Sensor Parkir", "Airbag", "ABS", "Kursi Reclining", "Ban Cadangan", "P3K", "Helm", "Jas Hujan"];

export default function UnitFormModal({ unit, categories, canEditPrice, onSave, onClose }) {
  const [form, setForm] = useState(() => getUnitFormValues(unit, categories));

  const [saving, setSaving] = useState(false);

  const updateField = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const images = [...new Set([...(unit?.images || []), unit?.image_url].filter(Boolean))];
  const photos = [
    ...images.map((value, i) => ({ value, label: `Foto unit ${i + 1}: ${value.split("/").pop()}` })),
    ...PRESET_IMAGES.filter((p) => !images.includes(p.value)),
  ];

  const facilities = [...new Set([...FACILITIES, ...form.features])];
  const toggle = (name) => setForm((prev) => ({ ...prev, features: prev.features.includes(name) ? prev.features.filter((f) => f !== name) : [...prev.features, name] }));

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(buildUnitPayload(form), unit?.unit_id || null);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay backdrop-blur-sm">
      <div className="bg-surface border border-line rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-surface border-b border-line-subtle px-6 py-4 flex items-center justify-between rounded-t-3xl">
          <h3 className="font-bold text-lg text-ink">{unit ? "Edit Data Unit" : "Tambah Unit Baru"}</h3>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-elevated hover:bg-hover flex items-center justify-center text-ink-muted cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="text-xs font-semibold text-ink-secondary mb-1 block">Nama Unit *</label><input required value={form.name} onChange={updateField("name")} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40" /></div>
            <div><label className="text-xs font-semibold text-ink-secondary mb-1 block">Kategori *</label><select value={form.categoryId} onChange={updateField("categoryId")} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40">{categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.category_name}</option>)}</select></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-ink-secondary mb-1 block">Harga per Jam (Rp)</label>
              <input disabled={!canEditPrice} type="number" min={0} step={5000} value={form.hourlyPrice} onChange={updateField("hourlyPrice")} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40" />
              <p className="text-[11px] text-ink-muted mt-1">Tarif sewa per jam (minimal 12 jam). Isi 0 bila belum tersedia.</p>
            </div>
            <div>
              <label className="text-xs font-semibold text-ink-secondary mb-1 block">Harga per Hari (Rp)</label>
              <input disabled={!canEditPrice} type="number" min={0} step={10000} value={form.price} onChange={updateField("price")} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40" />
              <p className="text-[11px] text-ink-muted mt-1">Isi 0 bila harga belum ditentukan; publik akan melihat &ldquo;Hubungi kami&rdquo;.</p>
            </div>
            <div>
              <label className="text-xs font-semibold text-ink-secondary mb-1 block">Harga per Bulan (Rp)</label>
              <input disabled={!canEditPrice} type="number" min={0} step={100000} value={form.monthlyPrice} onChange={updateField("monthlyPrice")} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40" />
              <p className="text-[11px] text-ink-muted mt-1">Tarif paket bulanan. Isi 0 bila belum tersedia.</p>
            </div>
            <div>
              <label className="text-xs font-semibold text-ink-secondary mb-1 block">Harga per Tahun (Rp)</label>
              <input disabled={!canEditPrice} type="number" min={0} step={1000000} value={form.yearlyPrice} onChange={updateField("yearlyPrice")} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40" />
              <p className="text-[11px] text-ink-muted mt-1">Tarif paket tahunan. Isi 0 bila belum tersedia.</p>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-ink-secondary mb-1 block">Jenis Layanan</label>
            <select value={form.serviceType} onChange={updateField("serviceType")} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40">
              <option value="Lepas Kunci">Lepas Kunci</option>
              <option value="Dengan Supir">Dengan Supir</option>
              <option value="Lepas Kunci / Dengan Supir">Lepas Kunci / Dengan Supir</option>
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="text-xs font-semibold text-ink-secondary mb-1 block">Transmisi</label><select value={form.transmission} onChange={updateField("transmission")} className="w-full px-3 py-2 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"><option value="Otomatis">Otomatis</option><option value="Manual">Manual</option></select></div>
            <div><label className="text-xs font-semibold text-ink-secondary mb-1 block">Bahan Bakar</label><input value={form.fuel} onChange={updateField("fuel")} className="w-full px-3 py-2 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40" /></div>
            <div><label className="text-xs font-semibold text-ink-secondary mb-1 block">Kursi</label><input type="number" min={2} max={60} value={form.seats} onChange={updateField("seats")} className="w-full px-3 py-2 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40" /></div>
          </div>
          <div>
            <label className="text-xs font-semibold text-ink-secondary mb-1 block">Foto Unit</label>
            <select value={form.image} onChange={updateField("image")} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40">
              {photos.map((preset) => <option key={preset.value} value={preset.value}>{preset.label}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3 text-xs text-ink-secondary">
            <label className="grid gap-1">Bagasi<input value={form.luggage} onChange={updateField("luggage")} placeholder="2 koper besar" className="px-3 py-2 rounded-xl bg-elevated border border-line text-ink min-w-0" /></label>
            <label className="grid gap-1">AC<select value={form.ac} onChange={updateField("ac")} className="px-3 py-2 rounded-xl bg-elevated border border-line text-ink"><option>Ya</option><option>Tidak</option></select></label>
            <label className="grid gap-1">Pintu<input type="number" min={0} max={6} value={form.doors} onChange={updateField("doors")} className="px-3 py-2 rounded-xl bg-elevated border border-line text-ink min-w-0" /></label>
          </div>
          <fieldset className="text-xs text-ink-secondary">
            <legend className="font-semibold mb-1">Fasilitas (centang hanya yang benar ada di unit)</legend>
            <div className="grid grid-cols-2 gap-1">
              {facilities.map((name) => <label key={name} className="flex gap-2"><input type="checkbox" checked={form.features.includes(name)} onChange={() => toggle(name)} />{name}</label>)}
            </div>
          </fieldset>
          <div><label className="text-xs font-semibold text-ink-secondary mb-1 block">Deskripsi</label><textarea rows={2} value={form.description} onChange={updateField("description")} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40" /></div>
          <button type="submit" disabled={saving} className="disabled:opacity-50 w-full py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm cursor-pointer">Simpan Data Unit</button>
        </form>
      </div>
    </div>
  );
}
