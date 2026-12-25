"use client";

import { useMemo } from "react";
import {
  BadgeCheck,
  CalendarRange,
  CarFront,
  CheckCircle2,
  Clock,
  Hourglass,
  KeyRound,
  Plus,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatRupiah, getOverdueDays } from "@/lib/format";
import { CHART_COLORS } from "@/lib/status";
import { buildFleetByCategory, buildOpsSummary } from "@/lib/adminMetrics";
import StatusBadge from "@/components/StatusBadge";
import { CHART_GRID, CHART_LEGEND, CHART_TICK, CHART_TOOLTIP } from "./adminConfig";

export default function OverviewTab({
  business,
  categories,
  units,
  bookings,
  stats,
  now,
  onAddUnit,
  onGoToBookings,
  onOpenBookingDetail,
}) {
  const opsSummary = useMemo(() => buildOpsSummary(bookings), [bookings]);
  const fleetByCategory = useMemo(() => buildFleetByCategory(categories, units), [categories, units]);

  const statCards = [
    { label: "Total Unit", val: units.length, sub: "Terdaftar di katalog", icon: CarFront, cls: "bg-elevated text-zinc-200" },
    { label: "Unit Tersedia", val: stats.availableUnits, sub: "Siap dipesan", icon: CheckCircle2, cls: "bg-accent-soft text-accent" },
    { label: "Disewa", val: stats.rentedUnits, sub: `${stats.utilPct}% dari total armada`, icon: KeyRound, cls: "bg-brand-soft text-brand" },
    { label: "Total Booking", val: bookings.length, sub: "Semua status", icon: CalendarRange, cls: "bg-brand-soft text-brand" },
    { label: "Menunggu Konfirmasi", val: stats.pendingCount, sub: "Perlu tindak lanjut", icon: Hourglass, cls: "bg-brand-soft text-brand" },
    { label: "Booking Dikembalikan", val: stats.completedCount, sub: "Transaksi selesai", icon: BadgeCheck, cls: "bg-accent-soft text-accent" },
  ];

  return (
    <div className="space-y-6">
      <div className="hero-pattern rounded-[24px] p-6 sm:p-7 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Dashboard Admin {business.business_name}</h1>
          <p className="text-white/80 text-xs sm:text-sm mt-1">
            Estimasi pendapatan terkonfirmasi: <strong className="text-brand">{formatRupiah(stats.estRevenue)}</strong> &bull; Utilisasi armada saat ini: <strong>{stats.utilPct}%</strong>
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button onClick={onAddUnit} className="px-4 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-black text-xs sm:text-sm font-semibold inline-flex items-center gap-2">
            <Plus className="w-4 h-4" /> Tambah Unit
          </button>
          <button onClick={onGoToBookings} className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2">
            <Clock className="w-4 h-4" /> Menunggu Konfirmasi ({stats.pendingCount})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map(({ label, val, sub, icon: Icon, cls }) => (
          <div key={label} className="bg-surface rounded-2xl p-5 border border-white/10 card-shadow flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${cls}`}><Icon className="w-6 h-6" /></div>
            <div>
              <div className="text-xs font-medium text-zinc-400">{label}</div>
              <div className="text-2xl sm:text-3xl font-extrabold text-zinc-100 leading-tight">{val}</div>
              <div className="text-[11px] text-zinc-500">{sub}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-surface rounded-2xl p-5 sm:p-6 border border-white/10 card-shadow">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="font-bold text-base text-zinc-100">Diagram Ringkasan Operasional &amp; Estimasi Pendapatan</h3>
              <p className="text-xs text-zinc-400">Perbandingan estimasi nilai transaksi &amp; jumlah booking per status</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-brand-soft text-brand text-[11px] font-semibold">Live Data</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={opsSummary}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} />
                <XAxis dataKey="status" tick={CHART_TICK} />
                <YAxis yAxisId="left" tick={CHART_TICK} tickFormatter={(v) => (v >= 1000000 ? `${(v / 1000000).toFixed(1)} jt` : v)} />
                <YAxis yAxisId="right" orientation="right" allowDecimals={false} tick={CHART_TICK} />
                <Tooltip {...CHART_TOOLTIP} formatter={(value, name) => (name === "Estimasi Nilai (Rp)" ? formatRupiah(value) : `${value} transaksi`)} />
                <Legend wrapperStyle={CHART_LEGEND} />
                <Bar yAxisId="left" dataKey="nilai" name="Estimasi Nilai (Rp)" radius={[10, 10, 0, 0]} maxBarThickness={46}>
                  {opsSummary.map((entry) => (
                    <Cell key={entry.status} fill={entry.color} />
                  ))}
                </Bar>
                <Line yAxisId="right" type="monotone" dataKey="jumlah" name="Jumlah Booking" stroke={CHART_COLORS.gold} strokeWidth={2.5} dot={{ r: 4, fill: CHART_COLORS.gold }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-surface rounded-2xl p-5 sm:p-6 border border-white/10 card-shadow">
          <h3 className="font-bold text-base text-zinc-100">Distribusi Status Booking</h3>
          <p className="text-xs text-zinc-400 mb-4">Proporsi seluruh permintaan sewa</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={opsSummary} dataKey="jumlah" nameKey="status" innerRadius={50} outerRadius={80} paddingAngle={3}>
                  {opsSummary.map((entry) => (
                    <Cell key={entry.status} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip {...CHART_TOOLTIP} />
                <Legend wrapperStyle={CHART_LEGEND} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-surface rounded-2xl p-5 sm:p-6 border border-white/10 card-shadow">
          <h3 className="font-bold text-base text-zinc-100">Status Armada per Kategori</h3>
          <p className="text-xs text-zinc-400 mb-4">Unit tersedia dibanding disewa / nonaktif</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fleetByCategory} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10, fill: "#a1a1aa" }} />
                <YAxis dataKey="kategori" type="category" width={85} tick={CHART_TICK} />
                <Tooltip {...CHART_TOOLTIP} />
                <Legend wrapperStyle={CHART_LEGEND} />
                <Bar dataKey="tersedia" name="Tersedia" stackId="a" fill={CHART_COLORS.teal} radius={[0, 4, 4, 0]} />
                <Bar dataKey="sibuk" name="Disewa / Nonaktif" stackId="a" fill={CHART_COLORS.gold} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-7 bg-surface rounded-2xl p-5 sm:p-6 border border-white/10 card-shadow">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base text-zinc-100">Aktivitas Pemesanan Terbaru</h3>
              <p className="text-xs text-zinc-400">Klik baris untuk konfirmasi atau lihat riwayat status</p>
            </div>
            <button onClick={onGoToBookings} className="text-xs font-semibold text-brand hover:underline">Lihat semua &rarr;</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-zinc-400 border-b border-white/10">
                  <th className="pb-2.5">Kode</th>
                  <th className="pb-2.5">Pelanggan</th>
                  <th className="pb-2.5">Unit</th>
                  <th className="pb-2.5 text-right">Estimasi</th>
                  <th className="pb-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {bookings.slice(0, 5).map((b) => {
                  const u = units.find((x) => x.unit_id === b.unit_id);
                  const lateDays = getOverdueDays(b, now);
                  return (
                    <tr key={b.booking_id} onClick={() => onOpenBookingDetail(b.booking_id)} className="hover:bg-white/5 cursor-pointer transition">
                      <td className="py-3 font-semibold text-xs text-brand whitespace-nowrap">{b.booking_id}</td>
                      <td className="py-3 font-medium text-zinc-100 whitespace-nowrap">{b.customer_name}</td>
                      <td className="py-3 text-zinc-400 text-xs">
                        <div>{u ? u.unit_name : b.unit_id}</div>
                        {lateDays > 0 && <StatusBadge status="overdue" label={`Belum Dikembalikan (${lateDays} hari)`} />}
                      </td>
                      <td className="py-3 text-right font-semibold text-xs whitespace-nowrap">{formatRupiah(b.estimated_price)}</td>
                      <td className="py-3 text-right"><StatusBadge status={b.booking_status} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
