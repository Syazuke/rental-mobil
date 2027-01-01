"use client";

import { Plus } from "lucide-react";
import { formatTarif } from "@/lib/utils/format";
import { summarizeUnitFleet } from "./unitFleet";

export default function UnitsTab({ units, getCategoryName, onAddUnit, onEditUnit }) {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Manajemen Unit</h1>
          <p className="text-sm text-ink-muted">Tambah, ubah, dan kelola data unit armada.</p>
        </div>
        {onAddUnit && <button onClick={onAddUnit} className="px-4 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-sm font-semibold inline-flex items-center gap-2 w-fit cursor-pointer">
          <Plus className="w-4 h-4" /> Tambah Unit Baru
        </button>}
      </div>
      <div className="bg-surface rounded-2xl border border-line overflow-x-auto card-shadow">
        <table className="stack-table w-full text-sm">
          <thead className="bg-elevated text-left text-xs text-ink-muted">
            <tr><th className="px-5 py-3.5">Unit</th><th className="px-5 py-3.5">Kategori</th><th className="px-5 py-3.5">Harga Sewa</th><th className="px-5 py-3.5">Armada</th><th className="px-5 py-3.5 text-right">Aksi</th></tr>
          </thead>
          <tbody className="divide-y divide-line-subtle">
            {units.map((u) => (
              <tr key={u.unit_id} className="hover:bg-hover">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3 text-left w-full">
                    <img src={u.image_url} alt="" className="w-14 h-10 rounded-lg object-cover bg-elevated" />
                    <div>
                      <div className="font-bold text-ink">{u.unit_name}</div>
                      <div className="text-xs text-ink-muted">{u.unit_id} &bull; {u.transmission}</div>
                    </div>
                  </div>
                </td>
                <td data-label="Kategori" className="px-5 py-3.5 text-ink-muted">{getCategoryName(u.category_id)}</td>
                <td data-label="Harga sewa" className="px-5 py-3.5">
                  <div className="font-semibold text-brand-text">{formatTarif(u.price)}/hari</div>
                  {Number(u.hourly_price) > 0 && (
                    <div className="text-[11px] text-ink-muted">{formatTarif(u.hourly_price)}/jam</div>
                  )}
                  {Number(u.monthly_price) > 0 && (
                    <div className="text-[11px] text-ink-muted">{formatTarif(u.monthly_price)}/bulan</div>
                  )}
                  {Number(u.yearly_price) > 0 && (
                    <div className="text-[11px] text-ink-muted">{formatTarif(u.yearly_price)}/tahun</div>
                  )}
                  {u.service_type && (
                    <div className="text-[11px] text-ink-muted">{u.service_type}</div>
                  )}
                </td>
                <td data-label="Armada" className="px-5 py-3.5">
                  {(() => {
                    const fleet = summarizeUnitFleet(u);
                    if (fleet.count === 0) {
                      return <span className="text-ink-muted">Belum ada plat</span>;
                    }
                    return (
                      <>
                        <div className="font-semibold text-ink">{fleet.count} kendaraan</div>
                        {fleet.plates.length > 0 && (
                          <div className="text-xs text-ink-muted break-words">{fleet.plates.join(", ")}</div>
                        )}
                        {fleet.maintenanceCount > 0 && (
                          <div className="text-[11px] font-semibold text-danger-text">{fleet.maintenanceCount} di bengkel</div>
                        )}
                      </>
                    );
                  })()}
                </td>
                <td className="px-5 py-3.5 text-right whitespace-nowrap">
                  <button onClick={() => onEditUnit(u)} className="px-3 py-1.5 rounded-lg bg-brand-soft text-brand-text text-xs font-semibold hover:bg-brand hover:text-brand-fg transition cursor-pointer">Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
