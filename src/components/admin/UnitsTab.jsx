"use client";

import { Plus } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";

export default function UnitsTab({ units, getCategoryName, onAddUnit, onEditUnit, onToggleUnitActive }) {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-100">Manajemen Unit</h1>
          <p className="text-sm text-zinc-400">Tambah, ubah, nonaktifkan, atau perbarui status ketersediaan unit.</p>
        </div>
        <button onClick={onAddUnit} className="px-4 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-black text-sm font-semibold inline-flex items-center gap-2 w-fit">
          <Plus className="w-4 h-4" /> Tambah Unit Baru
        </button>
      </div>
      <div className="bg-surface rounded-2xl border border-white/10 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-elevated text-left text-xs text-zinc-400">
            <tr><th className="px-5 py-3.5">Unit</th><th className="px-5 py-3.5">Kategori</th><th className="px-5 py-3.5">Harga / Hari</th><th className="px-5 py-3.5">Status</th><th className="px-5 py-3.5 text-right">Aksi</th></tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {units.map((u) => (
              <tr key={u.unit_id} className="hover:bg-white/5">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <img src={u.image_url} alt="" className="w-14 h-10 rounded-lg object-cover bg-elevated" />
                    <div>
                      <div className="font-bold text-zinc-100">{u.unit_name}</div>
                      <div className="text-xs text-zinc-400">{u.unit_id} &bull; {u.transmission}</div>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-zinc-400">{getCategoryName(u.category_id)}</td>
                <td className="px-5 py-3.5 font-semibold text-brand">{formatRupiah(u.price)}</td>
                <td className="px-5 py-3.5"><StatusBadge status={u.active ? u.availability_status : "inactive"} /></td>
                <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-1.5">
                  <button onClick={() => onEditUnit(u)} className="px-3 py-1.5 rounded-lg bg-brand-soft text-brand text-xs font-semibold hover:bg-brand hover:text-black transition">Edit</button>
                  <button onClick={() => onToggleUnitActive(u.unit_id)} className="px-3 py-1.5 rounded-lg bg-elevated text-zinc-300 text-xs font-semibold hover:bg-white/10 transition">{u.active ? "Nonaktifkan" : "Aktifkan"}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
