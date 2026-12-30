"use client";

import { Check, Clock, ExternalLink, MapPinned, Plus } from "lucide-react";

const GROUP_LABELS = {
  all: "Semua unit",
  mobil: "Mobil",
  motor: "Motor",
};

export default function AreaPagesTab({ areaPages, onAddArea, onEditArea }) {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Halaman Area</h1>
          <p className="text-sm text-ink-muted">
            Kelola informasi area unik. Halaman hanya terbit setelah konten
            dikonfirmasi klien.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddArea}
          className="px-4 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-sm font-semibold inline-flex items-center gap-2 w-fit cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Tambah Halaman Area
        </button>
      </div>

      <div className="bg-surface rounded-2xl border border-line overflow-x-auto card-shadow">
        <table className="stack-table w-full text-sm">
          <thead className="bg-elevated text-left text-xs text-ink-muted">
            <tr>
              <th className="px-5 py-3.5">Halaman</th>
              <th className="px-5 py-3.5">Area &amp; Layanan</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Konfirmasi Klien</th>
              <th className="px-5 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-subtle">
            {(areaPages || []).map((page) => {
              const published = page.status === "published" && page.client_confirmed;
              return (
                <tr key={page.area_id} className="hover:bg-hover">
                  <td className="px-5 py-3.5 xl:min-w-[240px]">
                    <div className="flex items-start gap-3">
                      <span className="w-9 h-9 rounded-xl bg-brand-soft text-brand-text border border-brand/25 flex items-center justify-center shrink-0">
                        <MapPinned className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="font-bold text-ink">{page.title}</div>
                        <div className="text-xs text-ink-muted">/{page.slug}</div>
                      </div>
                    </div>
                  </td>
                  <td data-label="Area" className="px-5 py-3.5 text-ink-muted xl:whitespace-nowrap">
                    <div>
                      <div className="font-semibold text-ink-secondary">
                        {page.area_name}
                      </div>
                      <div className="text-xs">
                        {page.service_label} &bull;{" "}
                        {GROUP_LABELS[page.unit_group] || "Semua unit"}
                      </div>
                    </div>
                  </td>
                  <td data-label="Status" className="px-5 py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                        page.status === "published"
                          ? "bg-green-500/10 text-green-700 border-green-500/30"
                          : "bg-elevated text-ink-muted border-line"
                      }`}
                    >
                      {page.status === "published" ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      {page.status === "published" ? "Terbit" : "Draft"}
                    </span>
                  </td>
                  <td data-label="Konfirmasi" className="px-5 py-3.5 xl:min-w-[210px]">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                        page.client_confirmed
                          ? "bg-brand-soft text-brand-text border-brand/30"
                          : "bg-elevated text-ink-muted border-line"
                      }`}
                    >
                      {page.client_confirmed ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      {page.client_confirmed
                        ? "Sudah dikonfirmasi"
                        : "Belum dikonfirmasi"}
                    </span>
                    {page.client_confirmed && page.client_confirmation_source && (
                      <div className="text-xs text-ink-muted mt-1.5">
                        {page.client_confirmation_source}
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-1.5">
                    {published && (
                      <a
                        href={`/area/${page.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-elevated text-ink-secondary border border-line text-xs font-semibold hover:bg-hover transition"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Lihat
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => onEditArea(page)}
                      className="px-3 py-1.5 rounded-lg bg-brand-soft text-brand-text text-xs font-semibold hover:bg-brand hover:text-brand-fg transition cursor-pointer"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              );
            })}
            {(areaPages || []).length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-sm text-ink-muted">
                  Belum ada halaman area. Tambahkan halaman baru untuk memulai.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
