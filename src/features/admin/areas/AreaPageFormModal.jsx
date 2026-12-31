"use client";

import { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import ImageUploadInput from "../components/ImageUploadInput";

const INPUT_CLASS =
  "w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40";

const EMPTY_FORM = {
  title: "",
  slug: "",
  meta_title: "",
  meta_description: "",
  area_name: "",
  service_label: "Sewa Mobil & Motor",
  unit_group: "all",
  intro: "",
  unique_info: "",
  highlights: "",
  hero_image: "",
  attractions: [],
  client_confirmed: false,
  client_confirmation_source: "",
  status: "draft",
};

function getFormValues(page) {
  if (!page) return EMPTY_FORM;
  return {
    title: page.title || "",
    slug: page.slug || "",
    meta_title: page.meta_title || "",
    meta_description: page.meta_description || "",
    area_name: page.area_name || "",
    service_label: page.service_label || "",
    unit_group: page.unit_group || "all",
    intro: page.intro || "",
    unique_info: page.unique_info || "",
    highlights: Array.isArray(page.highlights)
      ? page.highlights.join("\n")
      : "",
    hero_image: page.hero_image || "",
    attractions: (Array.isArray(page.attractions) ? page.attractions : []).map(
      (item) => ({
        nama: item.nama || "",
        deskripsi: item.deskripsi || "",
        gambar: item.gambar || "",
      }),
    ),
    client_confirmed: Boolean(page.client_confirmed),
    client_confirmation_source: page.client_confirmation_source || "",
    status: page.status === "published" ? "published" : "draft",
  };
}

function buildPayload(form) {
  const confirmed = Boolean(form.client_confirmed);
  return {
    title: form.title,
    slug: form.slug,
    meta_title: form.meta_title,
    meta_description: form.meta_description,
    area_name: form.area_name,
    service_label: form.service_label,
    unit_group: form.unit_group,
    intro: form.intro,
    unique_info: form.unique_info,
    highlights: form.highlights
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter(Boolean),
    hero_image: (form.hero_image || "").trim(),
    attractions: (form.attractions || [])
      .map((item) => ({
        nama: (item.nama || "").trim(),
        deskripsi: (item.deskripsi || "").trim(),
        gambar: (item.gambar || "").trim(),
      }))
      .filter((item) => item.nama || item.deskripsi || item.gambar),
    client_confirmed: confirmed,
    client_confirmation_source: confirmed
      ? form.client_confirmation_source
      : "",
    status: confirmed ? form.status : "draft",
  };
}

export default function AreaPageFormModal({ page, onSave, onClose }) {
  const [form, setForm] = useState(() => getFormValues(page));

  function updateContentValue(field, value) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
      client_confirmed: false,
      client_confirmation_source: "",
      status: "draft",
    }));
  }

  function updateContent(field) {
    return (e) => updateContentValue(field, e.target.value);
  }

  function updateAttraction(index, field, value) {
    setForm((prev) => ({
      ...prev,
      attractions: prev.attractions.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
      client_confirmed: false,
      client_confirmation_source: "",
      status: "draft",
    }));
  }

  function addAttraction() {
    setForm((prev) => ({
      ...prev,
      attractions: [
        ...prev.attractions,
        { nama: "", deskripsi: "", gambar: "" },
      ],
      client_confirmed: false,
      client_confirmation_source: "",
      status: "draft",
    }));
  }

  function removeAttraction(index) {
    setForm((prev) => ({
      ...prev,
      attractions: prev.attractions.filter(
        (_, itemIndex) => itemIndex !== index,
      ),
      client_confirmed: false,
      client_confirmation_source: "",
      status: "draft",
    }));
  }

  function updatePlain(field) {
    return (e) => {
      const value =
        e.target.type === "checkbox" ? e.target.checked : e.target.value;
      setForm((prev) => ({ ...prev, [field]: value }));
    };
  }

  function handleConfirmationChange(e) {
    const checked = e.target.checked;
    setForm((prev) => ({
      ...prev,
      client_confirmed: checked,
      client_confirmation_source: checked
        ? prev.client_confirmation_source
        : "",
      status: checked ? prev.status : "draft",
    }));
  }

  function handlePublishChange(e) {
    const checked = e.target.checked;
    setForm((prev) => ({
      ...prev,
      status: checked ? "published" : "draft",
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSave(buildPayload(form), page?.area_id || null);
  }

  const uniqueLength = form.unique_info.trim().length;
  const descriptionLength = form.meta_description.trim().length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay backdrop-blur-sm">
      <div className="bg-surface border border-line rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 z-10 bg-surface border-b border-line-subtle px-6 py-4 flex items-center justify-between rounded-t-3xl">
          <div>
            <h3 className="font-bold text-lg text-ink">
              {page ? "Edit Halaman Area" : "Tambah Halaman Area"}
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Konten yang diubah perlu dikonfirmasi ulang oleh klien sebelum
              terbit.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-elevated hover:bg-hover flex items-center justify-center text-ink-muted cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-ink-secondary mb-1 block">
                Judul Halaman *
              </label>
              <input
                required
                value={form.title}
                onChange={updateContent("title")}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-ink-secondary mb-1 block">
                Slug URL
              </label>
              <input
                value={form.slug}
                onChange={updateContent("slug")}
                placeholder="otomatis dari judul bila kosong"
                className={INPUT_CLASS}
              />
              <p className="text-[11px] text-ink-muted mt-1">
                Publik: /area/&lt;slug&gt;
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-ink-secondary mb-1 block">
                Nama Area *
              </label>
              <input
                required
                value={form.area_name}
                onChange={updateContent("area_name")}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-ink-secondary mb-1 block">
                Jenis Layanan *
              </label>
              <input
                required
                value={form.service_label}
                onChange={updateContent("service_label")}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-ink-secondary mb-1 block">
                Grup Unit Terkait
              </label>
              <select
                value={form.unit_group}
                onChange={updateContent("unit_group")}
                className={INPUT_CLASS}
              >
                <option value="mobil">Mobil</option>
                <option value="motor">Motor</option>
                <option value="all">Semua unit</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-ink-secondary mb-1 block">
                Judul SEO
              </label>
              <input
                value={form.meta_title}
                onChange={updateContent("meta_title")}
                placeholder="10-90 karakter, default dari judul"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-ink-secondary mb-1 block">
              Deskripsi SEO
            </label>
            <textarea
              rows={2}
              value={form.meta_description}
              onChange={updateContent("meta_description")}
              className={INPUT_CLASS}
            />
            <p className="text-[11px] text-ink-muted mt-1">
              Disarankan 50-180 karakter saat ini {descriptionLength} karakter.
            </p>
          </div>

          <div>
            <label className="text-xs font-semibold text-ink-secondary mb-1 block">
              Pengantar Halaman *
            </label>
            <textarea
              required
              rows={3}
              value={form.intro}
              onChange={updateContent("intro")}
              className={INPUT_CLASS}
            />
            <p className="text-[11px] text-ink-muted mt-1">
              40-600 karakter.
            </p>
          </div>

          <div>
            <label className="text-xs font-semibold text-ink-secondary mb-1 block">
              Informasi Unik Area *
            </label>
            <textarea
              required
              rows={4}
              value={form.unique_info}
              onChange={updateContent("unique_info")}
              className={INPUT_CLASS}
            />
            <p
              className={`text-[11px] mt-1 ${
                uniqueLength >= 80 ? "text-ink-muted" : "text-accent"
              }`}
            >
              Wajib minimal 80 karakter dan berbeda dari halaman area lain saat
              ini {uniqueLength} karakter.
            </p>
          </div>

          <div>
            <label className="text-xs font-semibold text-ink-secondary mb-1 block">
              Poin Highlight *
            </label>
            <textarea
              required
              rows={4}
              value={form.highlights}
              onChange={updateContent("highlights")}
              placeholder={"Satu poin per baris\nMinimal 2 poin, maksimal 6 poin"}
              className={INPUT_CLASS}
            />
            <p className="text-[11px] text-ink-muted mt-1">
              Satu poin per baris. Minimal 2 poin dan maksimal 6 poin.
            </p>
          </div>

          <div className="pt-2 border-t border-line-subtle space-y-4">
            <div>
              <h4 className="text-sm font-bold text-ink">
                Foto Header &amp; Wisata Populer (Opsional)
              </h4>
              <p className="text-xs text-ink-muted mt-1">
                Foto header tampil sebagai latar bagian atas halaman area.
                Kosongkan untuk memakai latar gelap polos. Daftar wisata
                disembunyikan jika kosong.
              </p>
            </div>

            <ImageUploadInput
              label="Foto Header Area"
              value={form.hero_image}
              onChange={(value) => updateContentValue("hero_image", value)}
              folder="areas"
              help="Format JPG, PNG, WebP, AVIF, atau GIF maksimal 4 MB."
            />

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <label className="text-xs font-semibold text-ink-secondary">
                  Daftar Wisata Populer ({form.attractions.length}/12)
                </label>
                <button
                  type="button"
                  onClick={addAttraction}
                  disabled={form.attractions.length >= 12}
                  className="px-3 py-1.5 rounded-lg bg-elevated border border-line text-ink-secondary text-xs font-semibold hover:bg-hover transition inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah Wisata
                </button>
              </div>

              {form.attractions.length === 0 && (
                <p className="text-xs text-ink-muted rounded-xl border border-dashed border-line p-4 text-center">
                  Belum ada wisata. Tambahkan tempat wisata yang relevan dengan
                  area ini.
                </p>
              )}

              {form.attractions.map((item, index) => (
                <div
                  key={index}
                  className="rounded-2xl border border-line bg-elevated/40 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-ink-secondary">
                      Wisata {index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeAttraction(index)}
                      aria-label={`Hapus wisata ${index + 1}`}
                      className="w-8 h-8 rounded-lg bg-elevated border border-line text-danger-text hover:bg-danger-soft flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-ink-secondary mb-1 block">
                      Nama Wisata
                    </label>
                    <input
                      value={item.nama}
                      onChange={(event) =>
                        updateAttraction(index, "nama", event.target.value)
                      }
                      placeholder="mis. Nama tempat wisata"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-ink-secondary mb-1 block">
                      Deskripsi Singkat
                    </label>
                    <textarea
                      rows={2}
                      value={item.deskripsi}
                      onChange={(event) =>
                        updateAttraction(index, "deskripsi", event.target.value)
                      }
                      placeholder="Deskripsi singkat 5-400 karakter"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <ImageUploadInput
                    label="Foto Wisata"
                    value={item.gambar}
                    onChange={(value) =>
                      updateAttraction(index, "gambar", value)
                    }
                    folder="areas"
                    compact
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-line-subtle space-y-4">
            <div>
              <h4 className="text-sm font-bold text-ink">
                Konfirmasi Klien &amp; Publikasi
              </h4>
              <p className="text-xs text-ink-muted mt-1">
                Halaman tidak dapat diterbitkan sebelum klien mengonfirmasi isi
                terbaru. Mengubah konten akan mereset status konfirmasi dan
                publikasi.
              </p>
            </div>

            <label className="flex items-start gap-2.5 rounded-xl bg-elevated border border-line p-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={form.client_confirmed}
                onChange={handleConfirmationChange}
                className="mt-0.5 w-4 h-4 accent-[var(--brand)]"
              />
              <span className="text-sm text-ink">
                Klien sudah mengonfirmasi konten halaman ini
              </span>
            </label>

            <div>
              <label className="text-xs font-semibold text-ink-secondary mb-1 block">
                Sumber / Bukti Konfirmasi Klien
              </label>
              <input
                value={form.client_confirmation_source}
                onChange={updatePlain("client_confirmation_source")}
                disabled={!form.client_confirmed}
                placeholder="mis. WhatsApp Bapak Andi, 29 Des 2026"
                className={`${INPUT_CLASS} disabled:opacity-60`}
              />
              <p className="text-[11px] text-ink-muted mt-1">
                Wajib diisi saat klien sudah mengonfirmasi.
              </p>
            </div>

            <label
              className={`flex items-start gap-2.5 rounded-xl border p-3.5 ${
                form.client_confirmed
                  ? "bg-brand-soft border-brand/30 cursor-pointer"
                  : "bg-elevated border-line opacity-60 cursor-not-allowed"
              }`}
            >
              <input
                type="checkbox"
                checked={form.status === "published"}
                onChange={handlePublishChange}
                disabled={!form.client_confirmed}
                className="mt-0.5 w-4 h-4 accent-[var(--brand)]"
              />
              <span className="text-sm text-ink">
                Terbitkan halaman di website publik dan sitemap
              </span>
            </label>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm cursor-pointer"
            >
              Simpan Halaman Area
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
