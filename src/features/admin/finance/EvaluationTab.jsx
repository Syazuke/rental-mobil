"use client";

import { useState } from "react";
import { formatRupiah } from "@/lib/utils/format";
import { getServiceLabel } from "@/lib/data/services";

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
  return { count: items.length, revenue: items.reduce((sum, b) => sum + (Number(b.estimated_price) || 0), 0) };
}

function Ranking({ title, note, rows, max }) {
  return (
    <section className="bg-surface border border-line rounded-2xl p-5">
      <h2 className="font-bold text-ink">{title}</h2>
      <p className="text-xs text-ink-muted mb-4">{note}</p>
      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.key}>
            <div className="flex justify-between gap-3 text-sm">
              <span className="font-semibold text-ink">{r.name}</span>
              <span className="text-ink-muted whitespace-nowrap">{r.count} sewa &bull; <b className="text-brand">{formatRupiah(r.revenue)}</b></span>
            </div>
            <div className="h-2 rounded-full bg-elevated mt-1.5">
              <div className="h-2 rounded-full bg-brand" style={{ width: `${max ? (r.revenue / max) * 100 : 0}%` }} />
            </div>
          </div>
        ))}
        {rows.length === 0 && <p className="text-sm text-ink-muted">Belum ada data.</p>}
      </div>
    </section>
  );
}

export default function EvaluationTab({ units, bookings }) {
  const [period, setPeriod] = useState("month");
  const [first, last] = periodRange(PERIODS.find((p) => p.id === period).months);

  const rented = bookings.filter(
    (b) => ["Confirmed", "Completed"].includes(b.booking_status) && b.start_date.slice(0, 7) >= first && b.start_date.slice(0, 7) <= last
  );

  const cars = units
    .filter((u) => u.active)
    .map((u) => ({ key: u.unit_id, name: u.unit_name, ...totals(rented.filter((b) => b.unit_id === u.unit_id)) }))
    .sort((a, b) => b.count - a.count || b.revenue - a.revenue);

  const best = cars.filter((c) => c.count > 0).slice(0, 5);
  const weak = cars.filter((c) => !best.includes(c)).reverse().slice(0, 5);

  const services = [...new Set(rented.map((b) => b.service_package || ""))]
    .map((id) => ({ key: id || "none", name: id ? getServiceLabel(id) : "Tanpa paket layanan", ...totals(rented.filter((b) => (b.service_package || "") === id)) }))
    .sort((a, b) => b.revenue - a.revenue);

  const max = Math.max(0, ...cars.map((c) => c.revenue));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Evaluasi Mobil</h1>
          <p className="text-sm text-ink-muted">Dihitung dari nilai booking yang dikonfirmasi dan selesai, berdasarkan tanggal mulai sewa.</p>
        </div>
        <div className="flex gap-2">
          {PERIODS.map((p) => (
            <button key={p.id} onClick={() => setPeriod(p.id)} className={`px-4 py-2 rounded-full text-xs font-semibold ${period === p.id ? "bg-brand text-brand-fg" : "bg-surface text-ink-secondary border border-line"}`}>
              {p.label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <Ranking title="Mobil Terlaris" note="Paling sering disewa" rows={best} max={max} />
        <Ranking title="Perlu Ditingkatkan" note="Paling jarang disewa, cocok untuk dipromosikan" rows={weak} max={max} />
      </div>
      <Ranking title="Pendapatan per Jenis Layanan" note="Layanan mana yang paling menghasilkan" rows={services} max={Math.max(0, ...services.map((s) => s.revenue))} />
    </div>
  );
}
