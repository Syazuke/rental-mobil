"use client";

import { FileSpreadsheet } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { BOOKING_STATUS_GROUPS } from "@/lib/status";
import StatusBadge from "@/components/StatusBadge";

export default function ReportsTab({
  reportPreviewRows,
  reportGreenCount,
  estRevenue,
  bookings,
  completedCount,
  onExport,
}) {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-100">Laporan Pemesanan</h1>
          <p className="text-sm text-zinc-400">Ringkasan jumlah transaksi dan estimasi pendapatan berdasarkan status.</p>
        </div>
        <button onClick={onExport} className="px-4 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-black text-sm font-semibold inline-flex items-center gap-2 w-fit">
          <FileSpreadsheet className="w-4 h-4" /> Export Laporan (Excel)
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <div className="bg-surface rounded-2xl p-5 border border-white/10">
          <div className="text-xs text-zinc-400 mb-1">Total Estimasi Pendapatan (Dikonfirmasi + Dikembalikan)</div>
          <div className="text-2xl font-extrabold text-brand">{formatRupiah(estRevenue)}</div>
        </div>
        <div className="bg-surface rounded-2xl p-5 border border-white/10">
          <div className="text-xs text-zinc-400 mb-1">Total Seluruh Pemesanan</div>
          <div className="text-2xl font-extrabold text-zinc-100">{bookings.length} transaksi</div>
        </div>
        <div className="bg-surface rounded-2xl p-5 border border-white/10">
          <div className="text-xs text-zinc-400 mb-1">Tingkat Penyelesaian</div>
          <div className="text-2xl font-extrabold text-accent">{bookings.length ? Math.round((completedCount / bookings.length) * 100) : 0}%</div>
        </div>
        <div className="bg-surface rounded-2xl p-5 border border-accent/25">
          <div className="text-xs text-zinc-400 mb-1">Selesai &amp; Sudah Diperbaiki</div>
          <div className="text-2xl font-extrabold text-accent">{reportGreenCount} transaksi</div>
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-white/10 overflow-hidden mb-6">
        <div className="p-5 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-sm text-zinc-100">Pratinjau Laporan</h3>
            <p className="text-xs text-zinc-400 mt-1">
              Baris <span className="text-accent font-semibold">teal</span> = sewa sudah selesai dan kendaraan sudah diperbaiki; baris lainnya belum.
              Di file Excel, baris ini diberi warna <span className="text-accent font-semibold">hijau</span> dan sisanya <span className="text-zinc-200 font-semibold">putih</span>.
            </p>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-zinc-400 shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-sm bg-accent-soft border border-accent/40" /> Selesai &amp; Diperbaiki
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-sm bg-elevated border border-white/20" /> Belum Selesai
            </span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-elevated text-left text-zinc-400">
              <tr>
                <th className="px-4 py-3">No</th>
                <th className="px-4 py-3">Kode Booking</th>
                <th className="px-4 py-3">Pelanggan</th>
                <th className="px-4 py-3">Unit</th>
                <th className="px-4 py-3">Mulai</th>
                <th className="px-4 py-3">Selesai</th>
                <th className="px-4 py-3">Durasi</th>
                <th className="px-4 py-3 text-right">Estimasi Biaya</th>
                <th className="px-4 py-3">Status Sewa</th>
                <th className="px-4 py-3">Status Perbaikan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {reportPreviewRows.map((r) => (
                <tr
                  key={r.booking_id}
                  className={r.green ? "bg-accent-soft/60 text-zinc-100" : "text-zinc-300 hover:bg-white/[0.03]"}
                >
                  <td className="px-4 py-2.5 text-center font-semibold">{r.no}</td>
                  <td className="px-4 py-2.5 font-bold whitespace-nowrap text-zinc-100">{r.booking_id}</td>
                  <td className="px-4 py-2.5 font-semibold whitespace-nowrap text-zinc-100">{r.customer_name}</td>
                  <td className="px-4 py-2.5">{r.unit_name}</td>
                  <td className="px-4 py-2.5 whitespace-nowrap">{r.start_date}</td>
                  <td className="px-4 py-2.5 whitespace-nowrap">{r.end_date}</td>
                  <td className="px-4 py-2.5 text-center whitespace-nowrap">{r.duration} hari</td>
                  <td className="px-4 py-2.5 text-right font-semibold whitespace-nowrap text-brand">{formatRupiah(r.estimated_price)}</td>
                  <td className={`px-4 py-2.5 font-bold whitespace-nowrap ${r.green ? "text-accent" : "text-zinc-400"}`}>{r.rental_status}</td>
                  <td className={`px-4 py-2.5 font-bold whitespace-nowrap ${r.green ? "text-accent" : "text-zinc-400"}`}>{r.repair_status}</td>
                </tr>
              ))}
              {reportPreviewRows.length === 0 && (
                <tr>
                  <td colSpan={10} className="px-4 py-8 text-center text-zinc-400">Belum ada data pemesanan untuk dilaporkan.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-surface rounded-2xl p-5 border border-white/10">
        <h3 className="font-bold text-sm text-zinc-100 mb-4">Jumlah Booking Berdasarkan Status</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {BOOKING_STATUS_GROUPS.map((group) => (
            <div key={group.label} className="bg-surface rounded-xl p-3.5 text-center border border-white/10">
              <div className="mb-1 flex justify-center"><StatusBadge status={group.statuses[0]} /></div>
              <div className="text-2xl font-extrabold text-zinc-100">{bookings.filter((b) => group.statuses.includes(b.booking_status)).length}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
