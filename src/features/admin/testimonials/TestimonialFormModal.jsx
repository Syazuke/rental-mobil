"use client";

import { useState } from "react";
import { Check, Clock, X } from "lucide-react";
import ImageUploadInput from "../components/ImageUploadInput";

const INPUT_CLASS =
  "w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40";

function getFormValues(item) {
  if (!item) {
    return {
      title: "",
      location: "",
      handover_date: "",
      image_url: "",
      area_id: "",
      sort_order: 0,
      active: true,
    };
  }
  return {
    title: item.title || "",
    location: item.location || "",
    handover_date: item.handover_date || "",
    image_url: item.image_url || "",
    area_id: item.area_id ? String(item.area_id) : "",
    sort_order: item.sort_order ?? 0,
    active: item.active !== false,
  };
}

export default function TestimonialFormModal({
  item,
  areaPages = [],
  onSave,
  onClose,
}) {
  const [form, setForm] = useState(() => getFormValues(item));

  function updateField(field) {
    return (event) => {
      const value =
        event.target.type === "checkbox"
          ? event.target.checked
          : event.target.value;
      setForm((prev) => ({ ...prev, [field]: value }));
    };
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSave(
      {
        title: form.title.trim(),
        location: form.location.trim(),
        handover_date: form.handover_date.trim(),
        image_url: form.image_url.trim(),
        area_id: form.area_id ? Number(form.area_id) : null,
        sort_order: Number(form.sort_order) || 0,
        active: Boolean(form.active),
      },
      item?.testimonial_id || null,
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay backdrop-blur-sm">
      <div className="bg-surface border border-line rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 z-10 bg-surface border-b border-line-subtle px-6 py-4 flex items-center justify-between rounded-t-3xl">
          <div>
            <h3 className="font-bold text-lg text-ink">
              {item ? "Edit Dokumentasi" : "Tambah Dokumentasi"}
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Dokumentasi aktif tampil di beranda dan halaman area yang dipilih.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir dokumentasi"
            className="w-9 h-9 rounded-full bg-elevated hover:bg-hover flex items-center justify-center text-ink-muted cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="text-xs font-semibold text-ink-secondary mb-1 block">
              Nama Unit / Judul Dokumentasi *
            </label>
            <input
              required
              value={form.title}
              onChange={updateField("title")}
              placeholder="mis. Serah Terima Toyota Avanza"
              className={INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-ink-secondary mb-1 block">
                Lokasi Pelanggan
              </label>
              <input
                value={form.location}
                onChange={updateField("location")}
                placeholder="mis. Singaparna, Tasikmalaya"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-ink-secondary mb-1 block">
                Tanggal Serah Terima
              </label>
              <input
                value={form.handover_date}
                onChange={updateField("handover_date")}
                placeholder="mis. 2 Januari 2026"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <ImageUploadInput
            label="Foto Dokumentasi *"
            value={form.image_url}
            onChange={(value) => setForm((prev) => ({ ...prev, image_url: value }))}
            folder="testimonials"
            help="Format JPG, PNG, WebP, AVIF, atau GIF maksimal 4 MB."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-ink-secondary mb-1 block">
                Tampilkan di Area
              </label>
              <select
                value={form.area_id}
                onChange={updateField("area_id")}
                className={INPUT_CLASS}
              >
                <option value="">Tanpa area (hanya beranda)</option>
                {(areaPages || []).map((page) => (
                  <option key={page.area_id} value={page.area_id}>
                    {page.area_name} — {page.title}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-ink-muted mt-1">
                Pilih halaman area agar foto tampil di dokumentasi area
                tersebut.
              </p>
            </div>
            <div>
              <label className="text-xs font-semibold text-ink-secondary mb-1 block">
                Urutan Tampil
              </label>
              <input
                type="number"
                min={0}
                value={form.sort_order}
                onChange={updateField("sort_order")}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 rounded-xl bg-elevated border border-line p-3.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.active}
              onChange={updateField("active")}
              className="mt-0.5 w-4 h-4 accent-[var(--brand)]"
            />
            <span className="flex items-center gap-2 text-sm text-ink">
              <Check className="w-4 h-4 text-brand-text" />
              Aktif dan tampil di website publik
            </span>
          </label>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm cursor-pointer"
            >
              Simpan Dokumentasi
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-xl bg-elevated border border-line text-ink-secondary font-semibold text-sm hover:bg-hover transition cursor-pointer"
            >
              Batal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function TestimonialStatusBadge({ active }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
        active
          ? "bg-success-soft text-success-text border-success-border"
          : "bg-elevated text-ink-muted border-line"
      }`}
    >
      {active ? (
        <Check className="w-3.5 h-3.5" />
      ) : (
        <Clock className="w-3.5 h-3.5" />
      )}
      {active ? "Aktif" : "Nonaktif"}
    </span>
  );
}
