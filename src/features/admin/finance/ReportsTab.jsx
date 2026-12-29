"use client";

import { FileSpreadsheet } from "lucide-react";
import { formatRupiah, formatTarif } from "@/lib/utils/format";
import { BOOKING_STATUS_GROUPS } from "@/lib/domain/status";
import StatusBadge from "@/components/ui/StatusBadge";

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
          <h1 className="text-2xl font-extrabold text-ink">Laporan Pemesanan</h1>
          <p className="text-sm text-ink-muted">Ringkasan jumlah transaksi dan estimasi pendapatan berdasarkan status.</p>
        </div>
        <button onClick={onExport} className="px-4 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-sm font-semibold inline-flex items-center gap-2 w-fit cursor-pointer">
          <FileSpreadsheet className="w-4 h-4" /> Export Laporan (Excel)
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <div className="bg-surface rounded-2xl p-5 border border-line card-shadow">
          <div className="text-xs text-ink-muted mb-1">Total Estimasi Pendapatan (Dikonfirmasi + Dikembalikan)</div>
          <div className="text-2xl font-extrabold text-brand-text">{formatRupiah(estRevenue)}</div>
        </div>
        <div className="bg-surface rounded-2xl p-5 border border-line card-shadow">
          <div className="text-xs text-ink-muted mb-1">Total Seluruh Pemesanan</div>
          <div className="text-2xl font-extrabold text-ink">{bookings.length} transaksi</div>
        </div>
        <div className="bg-surface rounded-2xl p-5 border border-line card-shadow">
          <div className="text-xs text-ink-muted mb-1">Tingkat Penyelesaian</div>
          <div className="text-2xl font-extrabold text-accent-text">{bookings.length ? Math.round((completedCount / bookings.length) * 100) : 0}%</div>
        </div>
        <div className="bg-surface rounded-2xl p-5 border border-accent/25 card-shadow">
          <div className="text-xs text-ink-muted mb-1">Selesai &amp; Sudah Diperbaiki</div>
          <div className="text-2xl font-extrabold text-accent-text">{reportGreenCount} transaksi</div>
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-line overflow-hidden mb-6 card-shadow">
        <div className="p-5 border-b border-line-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-sm text-ink">Pratinjau Laporan</h3>
            <p className="text-xs text-ink-muted mt-1">
              Baris <span className="text-accent-text font-semibold">aksen</span> = sewa sudah selesai dan kendaraan sudah diperbaiki; baris lainnya belum.
              Di file Excel, baris ini diberi warna <span className="text-accent-text font-semibold">hijau</span> dan sisanya <span className="text-ink-secondary font-semibold">putih</span>.
            </p>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-ink-muted shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-sm bg-accent-soft border border-accent/40" /> Selesai &amp; Diperbaiki
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-sm bg-elevated border border-line" /> Belum Selesai
            </span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-elevated text-left text-ink-muted">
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
            <tbody className="divide-y divide-line-subtle">
              {reportPreviewRows.map((r) => (
                <tr
                  key={r.booking_id}
                  className={r.green ? "bg-accent-soft text-ink" : "text-ink-secondary hover:bg-hover"}
                >
                  <td className="px-4 py-2.5 text-center font-semibold">{r.no}</td>
                  <td className="px-4 py-2.5 font-bold whitespace-nowrap text-ink">{r.booking_id}</td>
                  <td className="px-4 py-2.5 font-semibold whitespace-nowrap text-ink">{r.customer_name}</td>
                  <td className="px-4 py-2.5">{r.unit_name}</td>
                  <td className="px-4 py-2.5 whitespace-nowrap">{r.start_date}</td>
                  <td className="px-4 py-2.5 whitespace-nowrap">{r.end_date}</td>
                  <td className="px-4 py-2.5 text-center whitespace-nowrap">{r.duration} hari</td>
                  <td className="px-4 py-2.5 text-right font-semibold whitespace-nowrap text-brand-text">{formatTarif(r.estimated_price)}</td>
                  <td className={`px-4 py-2.5 font-bold whitespace-nowrap ${r.green ? "text-accent-text" : "text-ink-muted"}`}>{r.rental_status}</td>
                  <td className={`px-4 py-2.5 font-bold whitespace-nowrap ${r.green ? "text-accent-text" : "text-ink-muted"}`}>{r.repair_status}</td>
                </tr>
              ))}
              {reportPreviewRows.length === 0 && (
                <tr>
                  <td colSpan={10} className="px-4 py-8 text-center text-ink-muted">Belum ada data pemesanan untuk dilaporkan.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-surface rounded-2xl p-5 border border-line card-shadow">
        <h3 className="font-bold text-sm text-ink mb-4">Jumlah Booking Berdasarkan Status</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {BOOKING_STATUS_GROUPS.map((group) => (
            <div key={group.label} className="bg-elevated rounded-xl p-3.5 text-center border border-line">
              <div className="mb-1 flex justify-center"><StatusBadge status={group.statuses[0]} /></div>
              <div className="text-2xl font-extrabold text-ink">{bookings.filter((b) => group.statuses.includes(b.booking_status)).length}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
