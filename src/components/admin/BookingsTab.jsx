"use client";

import { FileSpreadsheet } from "lucide-react";
import WalkInButton from "./WalkInButton";
import { formatRupiah, getOverdueDays } from "@/lib/format";
import { BOOKING_STATUS_GROUPS } from "@/lib/status";
import { isRunning, rowColor } from "@/lib/rental";
import StatusBadge from "@/components/StatusBadge";

function RepairBadge({ repaired }) {
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
        repaired
          ? "bg-accent-soft text-accent border-accent/30"
          : "bg-brand-soft text-brand border-brand/30"
      }`}
    >
      {repaired ? "Sudah Diperbaiki" : "Belum Diperbaiki"}
    </span>
  );
}

export default function BookingsTab({
  filteredBookings,
  units,
  now,
  bookingFilter,
  onFilterChange,
  overdueCount,
  onOpenDetail,
  onExport,
}) {
  const filters = ["Semua", ...BOOKING_STATUS_GROUPS.map((g) => g.label), "Belum Dikembalikan"];

  return (
    <div>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-100">Manajemen Booking</h1>
          <p className="text-sm text-zinc-400">Dilengkapi deteksi benturan jadwal (BR-06) dan riwayat perubahan status (BR-09).</p>
        </div>
        <button onClick={onExport} className="px-4 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-black text-sm font-semibold inline-flex items-center gap-2 w-fit">
          <FileSpreadsheet className="w-4 h-4" /> Export Data Booking (Excel)
        </button>
      </div>
      <WalkInButton />
      <div className="flex flex-wrap gap-2 mb-5">
        {filters.map((filter) => (
          <button
            key={filter}
            onClick={() => onFilterChange(filter)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
              bookingFilter === filter
                ? filter === "Belum Dikembalikan"
                  ? "bg-red-600 text-white"
                  : "bg-brand text-black"
                : filter === "Belum Dikembalikan"
                ? "bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20"
                : "bg-surface text-zinc-300 border border-white/10 hover:bg-brand-soft"
            }`}
          >
            {filter}{filter === "Belum Dikembalikan" && overdueCount > 0 ? ` (${overdueCount})` : ""}
          </button>
        ))}
      </div>
      <div className="bg-surface rounded-2xl border border-white/10 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-elevated text-left text-xs text-zinc-400">
            <tr><th className="px-5 py-3.5">Kode</th><th className="px-5 py-3.5">Pelanggan</th><th className="px-5 py-3.5">Unit &amp; Jadwal</th><th className="px-5 py-3.5">Estimasi</th><th className="px-5 py-3.5">Status</th><th className="px-5 py-3.5 text-right">Aksi</th></tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {filteredBookings.map((b) => {
              const u = units.find((x) => x.unit_id === b.unit_id);
              const lateDays = getOverdueDays(b, now);
              return (
                <tr key={b.booking_id} className={`hover:bg-white/5 ${lateDays > 0 ? "bg-red-500/20" : rowColor(b)}`}>
                  <td className="px-5 py-3.5 font-bold text-xs text-brand">{b.booking_id}</td>
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-zinc-100">{b.customer_name}</div>
                    <div className="text-xs text-zinc-400">{b.phone_number}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="font-medium text-zinc-200">{u ? u.unit_name : b.unit_id}</div>
                    <div className="text-xs text-zinc-400">{b.start_date} {b.start_time} s/d {b.end_date} {b.end_time} ({b.package_hours} jam)</div>
                    {isRunning(b) && <div className="text-xs text-sky-400">{b.plate_number} {b.driver_name && `• Sopir: ${b.driver_name}`}</div>}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-zinc-100">{formatRupiah(b.estimated_price)}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge status={b.booking_status} label={isRunning(b) ? "Sedang Berjalan" : undefined} />
                      <span className="text-[10px] text-zinc-300">{b.payment_status}</span>
                      {lateDays > 0 && <StatusBadge status="overdue" label={`Belum Dikembalikan (${lateDays} hari)`} />}
                      {b.booking_status === "Completed" && <RepairBadge repaired={b.vehicle_repaired} />}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button onClick={() => onOpenDetail(b.booking_id)} className="px-3 py-1.5 rounded-lg bg-brand-soft text-brand text-xs font-semibold hover:bg-brand hover:text-black transition">Kelola</button>
                  </td>
                </tr>
              );
            })}
            {filteredBookings.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-sm text-zinc-400">Tidak ada booking untuk filter ini.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
