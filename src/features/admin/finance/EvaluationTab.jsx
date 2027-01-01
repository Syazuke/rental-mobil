"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/utils/api";
import UnitCashDetail from "./UnitCashDetail";
import { formatRupiah } from "@/lib/utils/format";
import { getServiceLabel } from "@/lib/data/services";
import { bookingHours, toDays } from "@/lib/domain/unitReport";
import { useRental } from "@/context/RentalContext";

const PERIODS = [
  { id: "month", label: "Bulan ini", months: 1 },
  { id: "quarter", label: "3 bulan", months: 3 },
  { id: "all", label: "Semua", months: 0 },
];

function periodRange(months) {
  if (!months) return ["0000-00", "9999-99"];
  const now = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" }).slice(0, 7);
  const [year, month] = now.split("-").map(Number);
  const first = new Date(Date.UTC(year, month - months, 1)).toISOString().slice(0, 7);
  return [first, now];
}

function totals(items) {
  return { count: items.length, hours: items.reduce((sum, b) => sum + bookingHours(b), 0), revenue: items.reduce((sum, b) => sum + (Number(b.estimated_price) || 0), 0) };
}

function Ranking({ title, note, rows, owner }) {
  const value = (r) => (owner ? r.revenue : r.count);
  const max = Math.max(1, ...rows.map(value));
  return (
    <section className="bg-surface border border-line rounded-2xl p-5">
      <h2 className="font-bold text-ink">{title}</h2>
      <p className="text-xs text-ink-muted mb-4">{note}</p>
      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.key}>
            <div className="flex flex-wrap justify-between gap-x-3 text-sm">
              <span className="font-semibold text-ink">{r.name}</span>
              <span className="text-ink-muted whitespace-nowrap">{r.count} sewa{owner && <> &bull; <b className="text-brand-text">{formatRupiah(r.revenue)}</b></>}</span>
            </div>
            <div className="h-2 rounded-full bg-elevated mt-1.5">
              <div className="h-2 rounded-full bg-brand" style={{ width: `${(value(r) / max) * 100}%` }} />
            </div>
          </div>
        ))}
        {rows.length === 0 && <p className="text-sm text-ink-muted">Belum ada data.</p>}
      </div>
    </section>
  );
}

function FleetChart({ title, rows, owner, detail }) {
  const [open, setOpen] = useState(null);
  const max = Math.max(1, ...rows.map((r) => r.hours));
  return (
    <section className="bg-surface border border-line rounded-2xl p-4 sm:p-5">
      <h2 className="font-bold text-ink">{title}</h2>
      <p className="text-xs text-ink-muted mb-4">Urut menurut lama disewa: paling sebentar (atas) sampai paling lama (bawah).{owner && " Klik nama unit untuk melihat pemasukan dan pengeluarannya."}</p>
      <ol className="space-y-3">
        {rows.map((r) => (
          <li key={r.key} className="grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[14rem_minmax(0,1fr)_13rem] items-center gap-x-3 gap-y-1 text-sm">
            {owner ? (
              <button type="button" aria-expanded={open === r.key} onClick={() => setOpen(open === r.key ? null : r.key)} className="text-left font-semibold text-ink break-words hover:underline cursor-pointer">{r.name}</button>
            ) : <span className="font-semibold text-ink break-words">{r.name}</span>}
            <span className="text-right text-ink-muted whitespace-nowrap md:order-3">
              <b className="text-ink">{toDays(r.hours)} hari</b> &bull; {r.count} sewa{owner && <> &bull; {formatRupiah(r.revenue)}</>}
            </span>
            <span className="col-span-2 md:col-span-1 md:order-2 h-3 rounded-full bg-elevated overflow-hidden">
              <span className="block h-full rounded-full bg-brand" style={{ width: `${(r.hours / max) * 100}%` }} />
            </span>
            {owner && open === r.key && detail(r.key)}
          </li>
        ))}
      </ol>
      {rows.length === 0 && <p className="text-sm text-ink-muted">Belum ada data.</p>}
    </section>
  );
}

export default function EvaluationTab({ units, bookings, getCategoryName, owner }) {
  const [period, setPeriod] = useState("month");
  const [first, last] = periodRange(PERIODS.find((p) => p.id === period).months);
  const [finance, setFinance] = useState(null);
  const [error, setError] = useState("");
  const { business, showToast } = useRental();
  const thisMonth = periodRange(1)[0];
  const [from, setFrom] = useState(thisMonth);
  const [to, setTo] = useState(thisMonth);

  async function exportUnits() {
    if (!from || !to || from > to) return showToast("Bulan awal harus sebelum atau sama dengan bulan akhir.", "error");
    try {
      // Ambil data terbaru supaya transaksi yang baru dicatat ikut.
      const data = await api("/api/admin/finance");
      const { downloadUnitReport } = await import("@/lib/domain/unitReport");
      downloadUnitReport({ units, bookings, rows: data.rows, extras: data.extras, first: from, last: to, businessName: business.business_name });
    } catch (e) {
      showToast(e.message, "error");
    }
  }

  useEffect(() => {
    if (owner) api("/api/admin/finance").then(setFinance).catch((e) => setError(e.message));
  }, [owner, bookings]);

  const detail = (id) => finance
    ? <UnitCashDetail unit={units.find((u) => u.unit_id === id)} bookings={bookings} rows={finance.rows} first={first} last={last} />
    : <p className="col-span-full order-last text-xs text-ink-muted">{error || "Memuat transaksi..."}</p>;

  const rented = bookings.filter(
    (b) => ["Confirmed", "Completed"].includes(b.booking_status) && b.start_date.slice(0, 7) >= first && b.start_date.slice(0, 7) <= last
  );

  const fleet = units
    .map((u) => ({ key: u.unit_id, name: u.active ? u.unit_name : `${u.unit_name} (nonaktif)`, active: u.active, motor: /motor/i.test(getCategoryName(u.category_id)), ...totals(rented.filter((b) => b.unit_id === u.unit_id)) }))
    .filter((u) => u.active || u.count > 0)
    .sort((a, b) => a.hours - b.hours || a.count - b.count || (owner ? a.revenue - b.revenue : 0) || a.name.localeCompare(b.name));
  const cars = fleet.filter((u) => !u.motor);
  const motors = fleet.filter((u) => u.motor);

  const services = [...new Set(rented.map((b) => b.service_package || ""))]
    .map((id) => ({ key: id || "none", name: id ? getServiceLabel(id) : "Tanpa paket layanan", ...totals(rented.filter((b) => (b.service_package || "") === id)) }))
    .sort((a, b) => (owner ? b.revenue - a.revenue : b.count - a.count));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Evaluasi Kendaraan</h1>
          <p className="text-sm text-ink-muted">Dihitung dari {owner ? "nilai" : "jumlah"} booking yang dikonfirmasi dan selesai, berdasarkan tanggal mulai sewa.</p>
        </div>
        <div className="flex gap-2">
          {PERIODS.map((p) => (
            <button key={p.id} onClick={() => setPeriod(p.id)} className={`px-4 py-2 rounded-full text-sm font-semibold ${period === p.id ? "bg-brand text-brand-fg" : "bg-surface text-ink-secondary border border-line"}`}>
              {p.label}
            </button>
          ))}
        </div>
      </div>
      {owner && (
        <section className="bg-surface border border-line rounded-2xl p-4 sm:p-5">
          <h2 className="font-bold text-ink">Export Excel: Pendapatan per Unit</h2>
          <p className="text-xs text-ink-muted mb-3">Rekap tiap unit, rincian tiap sewa, serta uang masuk dan keluar.</p>
          <div className="flex flex-wrap items-end gap-3 text-xs text-ink-muted">
            <label>Dari bulan<input type="month" value={from} onChange={(e) => setFrom(e.target.value)} className="block mt-1 px-3 py-2 rounded-lg bg-elevated border border-line text-ink text-sm" /></label>
            <label>Sampai bulan<input type="month" value={to} onChange={(e) => setTo(e.target.value)} className="block mt-1 px-3 py-2 rounded-lg bg-elevated border border-line text-ink text-sm" /></label>
            <button type="button" onClick={exportUnits} className="px-4 py-2.5 rounded-lg bg-brand text-brand-fg font-semibold cursor-pointer">Export Excel</button>
          </div>
        </section>
      )}
      <FleetChart title="Semua Kendaraan" rows={cars} owner={owner} detail={detail} />
      {motors.length > 0 && <FleetChart title="Semua Motor" rows={motors} owner={owner} detail={detail} />}
      <Ranking title={owner ? "Pendapatan per Jenis Layanan" : "Sewa per Jenis Layanan"} note={owner ? "Layanan mana yang paling menghasilkan" : "Layanan mana yang paling sering disewa"} rows={services} owner={owner} />
    </div>
  );
}
