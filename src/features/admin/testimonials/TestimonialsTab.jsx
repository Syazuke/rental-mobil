"use client";

import { Plus } from "lucide-react";
import { TestimonialStatusBadge } from "./TestimonialFormModal";

export default function TestimonialsTab({
  testimonials = [],
  areaPages = [],
  onAdd,
  onEdit,
  onToggleActive,
}) {
  const areaMap = new Map(
    (areaPages || []).map((page) => [Number(page.area_id), page]),
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">
            Dokumentasi Pelanggan
          </h1>
          <p className="text-sm text-ink-muted">
            Unggah foto serah terima, pilih area tampil, dan atur status aktif.
          </p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="px-4 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-sm font-semibold inline-flex items-center gap-2 w-fit cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Tambah Dokumentasi
        </button>
      </div>

      <div className="bg-surface rounded-2xl border border-line overflow-x-auto card-shadow">
        <table className="stack-table w-full text-sm">
          <thead className="bg-elevated text-left text-xs text-ink-muted">
            <tr>
              <th className="px-5 py-3.5">Foto &amp; Judul</th>
              <th className="px-5 py-3.5">Lokasi &amp; Tanggal</th>
              <th className="px-5 py-3.5">Area</th>
              <th className="px-5 py-3.5">Urutan</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-subtle">
            {(testimonials || []).map((item) => {
              const area = item.area_id ? areaMap.get(Number(item.area_id)) : null;
              return (
                <tr key={item.testimonial_id} className="hover:bg-hover">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-14 rounded-lg overflow-hidden bg-elevated border border-line shrink-0">
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-ink">{item.title}</div>
                        <div className="text-xs text-ink-muted">
                          #{item.testimonial_id}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td data-label="Lokasi & Tanggal" className="px-5 py-3.5 text-ink-muted">
                    <div>{item.location || "-"}</div>
                    <div className="text-xs">{item.handover_date || "-"}</div>
                  </td>
                  <td data-label="Area" className="px-5 py-3.5 text-ink-muted">
                    {area ? area.area_name || area.title : "Tanpa area"}
                  </td>
                  <td data-label="Urutan" className="px-5 py-3.5 text-ink-muted">
                    {item.sort_order}
                  </td>
                  <td data-label="Status" className="px-5 py-3.5 whitespace-nowrap">
                    <TestimonialStatusBadge active={item.active} />
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-1.5">
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      className="px-3 py-1.5 rounded-lg bg-brand-soft text-brand-text text-sm font-semibold hover:bg-brand hover:text-brand-fg transition cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleActive(item)}
                      className="px-3 py-1.5 rounded-lg bg-elevated text-ink-secondary border border-line text-sm font-semibold hover:bg-hover transition cursor-pointer"
                    >
                      {item.active ? "Nonaktifkan" : "Aktifkan"}
                    </button>
                  </td>
                </tr>
              );
            })}
            {(testimonials || []).length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-5 py-10 text-center text-sm text-ink-muted"
                >
                  Belum ada dokumentasi pelanggan. Tambahkan foto serah terima
                  untuk memulai.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
