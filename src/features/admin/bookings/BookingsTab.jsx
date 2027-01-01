"use client";

import { useState } from "react";
import { FileSpreadsheet, Search } from "lucide-react";
import WalkInButton from "./WalkInButton";
import { useRental } from "@/context/RentalContext";
import { garageWarning } from "@/lib/domain/garage";
import { lateFee, lateFeeText } from "@/lib/domain/lateFee";
import { formatLate, formatRupiah, getOverdueDays, isPartnerBooking } from "@/lib/utils/format";
import { BOOKING_STATUS_GROUPS } from "@/lib/domain/status";
import { isRunning, rowColor, durationLabel } from "@/lib/domain/rental";
import StatusBadge from "@/components/ui/StatusBadge";

function RepairBadge({ repaired }) {
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
        repaired
          ? "bg-accent-soft text-accent-text border-accent/30"
          : "bg-brand-soft text-brand-text border-brand/35"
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
  const [query, setQuery] = useState("");
  const { bookings } = useRental();
  const needle = query.trim().toLowerCase();
  const shown = needle
    ? filteredBookings.filter((b) => [b.booking_id, b.customer_name, b.phone_number, b.plate_number, units.find((x) => x.unit_id === b.unit_id)?.unit_name].join(" ").toLowerCase().includes(needle))
    : filteredBookings;
  const filters = ["Semua", ...BOOKING_STATUS_GROUPS.map((g) => g.label), "Belum Dikembalikan"];

  return (
    <div>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Manajemen Booking</h1>
          <p className="text-sm text-ink-muted">Cari pesanan, lalu tekan Kelola.</p>
        </div>
        <button onClick={onExport} className="px-4 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-sm font-semibold inline-flex items-center gap-2 w-fit">
          <FileSpreadsheet className="w-4 h-4" /> Export Data Booking (Excel)
        </button>
      </div>
      <WalkInButton />
      <label className="relative block mb-3">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama, kode, no. WA, atau plat" aria-label="Cari booking" className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-surface border border-line text-ink text-sm" />
      </label>
      <div className="flex flex-wrap gap-2 mb-5">
        {filters.map((filter) => (
          <button
            key={filter}
            onClick={() => onFilterChange(filter)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
              bookingFilter === filter
                ? filter === "Belum Dikembalikan"
                  ? "bg-red-600 text-white"
                  : "bg-brand text-brand-fg"
                : filter === "Belum Dikembalikan"
                ? "bg-danger-soft text-danger-text border border-danger-border hover:opacity-90"
                : "bg-surface text-ink-secondary border border-line hover:bg-brand-soft"
            }`}
          >
            {filter}{filter === "Belum Dikembalikan" && overdueCount > 0 ? ` (${overdueCount})` : ""}
          </button>
        ))}
      </div>
      <div className="bg-surface rounded-2xl border border-line overflow-x-auto card-shadow">
        <table className="stack-table w-full text-sm">
          <thead className="bg-elevated text-left text-xs text-ink-muted">
            <tr><th className="px-5 py-3.5">Kode</th><th className="px-5 py-3.5">Pelanggan</th><th className="px-5 py-3.5">Unit &amp; Jadwal</th><th className="px-5 py-3.5">Estimasi</th><th className="px-5 py-3.5">Status</th><th className="px-5 py-3.5 text-right">Aksi</th></tr>
          </thead>
          <tbody className="divide-y divide-line-subtle">
            {shown.map((b) => {
              const u = units.find((x) => x.unit_id === b.unit_id);
              const lateDays = getOverdueDays(b, now);
              return (
                <tr key={b.booking_id} className={`hover:bg-hover ${lateDays > 0 ? "bg-red-500/20" : rowColor(b)}`}>
                  <td data-label="Kode" className="px-5 py-3.5 font-bold text-xs text-brand">{b.booking_id}</td>
                  <td data-label="Penyewa" className="px-5 py-3.5">
                    <div>
                      <div className="font-semibold text-ink">{b.customer_name}</div>
                      <div className="text-xs text-ink-muted">{b.phone_number}</div>
                    </div>
                  </td>
                  <td data-label="Sewa" className="px-5 py-3.5">
                    <div>
                    <div className="font-medium text-ink-secondary flex items-center gap-1.5 flex-wrap">
                      <span>{u ? u.unit_name : b.unit_id}</span>
                      {isPartnerBooking(b) && <StatusBadge status="rekanan" label="Rekanan" />}
                      {garageWarning(bookings, b, u) && <span title={garageWarning(bookings, b, u)} className="px-2 py-0.5 rounded-full text-[10px] font-bold border border-danger-border bg-danger-soft text-danger-text">Tidak ada di garasi</span>}
                    </div>
                    <div className="text-xs text-ink-muted">{b.start_date} {b.start_time} s/d {b.end_date} {b.end_time} ({durationLabel(b)})</div>
                    {isRunning(b) && <div className="text-xs text-sky-400">{b.plate_number} {b.driver_name && `• Sopir: ${b.driver_name}`}</div>}
                    </div>
                  </td>
                  <td data-label="Biaya" className="px-5 py-3.5 font-semibold text-ink">{formatRupiah(b.estimated_price)}</td>
                  <td data-label="Status" className="px-5 py-3.5">
                    <div className="flex flex-wrap items-center justify-end xl:justify-start gap-1.5">
                      <StatusBadge status={b.booking_status} label={isRunning(b) ? "Sedang Berjalan" : undefined} />
                      <span className="text-[10px] text-ink-secondary">{b.payment_status}{b.due > 0 && ` · sisa ${formatRupiah(b.due)}`}</span>
                      {lateDays > 0 && <StatusBadge status="overdue" label={b.picked_up_at ? `Belum Dikembalikan (${formatLate(b, now)})` : "Jadwal lewat, belum diserahkan"} />}
                      {lateFee(b, u, now).hours > 0 && <span className="text-[10px] font-bold text-danger-text">{lateFeeText(lateFee(b, u, now))}</span>}
                      {b.booking_status === "Completed" && <RepairBadge repaired={b.vehicle_repaired} />}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button onClick={() => onOpenDetail(b.booking_id)} className="w-full xl:w-auto px-3 py-2.5 xl:py-1.5 rounded-lg bg-brand-soft text-brand-text text-xs font-semibold hover:bg-brand hover:text-brand-fg transition cursor-pointer">Kelola</button>
                  </td>
                </tr>
              );
            })}
            {shown.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-sm text-ink-muted">Tidak ada booking yang cocok.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
