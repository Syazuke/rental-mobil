"use client";

import { useState } from "react";
import { buildBoard } from "@/lib/domain/armada";
import { Card, FIELD, PageHeader, Stat } from "../components/ui";

const STATES = {
  booked: ["B", "Dibooking", "bg-elevated text-ink border border-line"],
  pending: ["?", "Menunggu", "bg-surface text-ink border border-line-strong"],
  running: ["J", "Jalan", "bg-info-soft text-info-text"],
  done: ["S", "Selesai", "bg-success-soft text-success-text"],
  late: ["T", "Terlambat", "bg-danger-soft text-danger-text"],
  conflict: ["!", "Bentrok", "bg-danger-solid text-white"],
};

export default function ArmadaBoard({ units, bookings, now, onOpenDetail }) {
  const stamp = new Date(now || Date.now()).toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" }).slice(0, 16);
  const [month, setMonth] = useState(stamp.slice(0, 7));
  const vehicles = units.flatMap((u) => (u.vehicles || []).map((v) => ({ ...v, name: u.unit_name, off: !u.active || u.availability_status === "maintenance" || Boolean(Number(v.maintenance)) })));
  const board = buildBoard({ vehicles, bookings, month, now: stamp });
  const today = stamp.slice(0, 10);

  return (
    <div className="space-y-4">
      <PageHeader title="Jadwal armada">
        <input type="month" aria-label="Bulan" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} className={FIELD.replace("w-full", "w-auto")} />
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Berangkat hari ini" value={board.today.departing.length} />
        <Stat label="Kembali hari ini" value={board.today.returning.length} />
        <Stat label="Terlambat" value={board.today.late.length} />
        <Stat label="Kendaraan siap" value={board.today.free.length} />
      </div>

      <div className="flex flex-wrap gap-2 text-xs text-ink-muted">
        {Object.values(STATES).map(([code, label, tone]) => (
          <span key={code} className="flex items-center gap-1">
            <b className={`w-5 h-5 rounded grid place-items-center ${tone}`}>{code}</b>
            {label}
          </span>
        ))}
      </div>

      <div className="overflow-x-auto bg-surface border border-line rounded-2xl">
        <table className="w-full text-sm border-collapse [&_th]:border [&_th]:border-line [&_td]:border [&_td]:border-line">
          <thead>
            <tr>
              <th className="sticky left-0 bg-surface text-left p-2 min-w-36">Kendaraan</th>
              {board.days.map((d) => (
                <th key={d} className={`min-w-8 p-1 ${d === today ? "bg-brand text-brand-fg" : "text-ink-muted"}`}>{Number(d.slice(8))}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {board.rows.map((row) => (
              <tr key={row.plate} className="border-t border-line">
                <th className="sticky left-0 bg-surface text-left p-2 font-semibold whitespace-nowrap">
                  {row.name}
                  <span className="block font-normal text-ink-muted">{row.plate}{row.ownership !== "Milik" && ` · ${row.ownership}`}</span>
                </th>
                {row.cells.map((cell) => {
                  const [code, label, tone] = STATES[cell.state] || [];
                  return (
                    <td key={cell.day} className={`p-0.5 text-center ${cell.day === today ? "bg-brand/10" : ""}`}>
                      {code && (
                        <button type="button" title={`${label}: ${cell.ids.join(", ")}`} onClick={() => onOpenDetail(cell.ids.at(-1))} className={`w-7 h-8 rounded font-bold cursor-pointer ${tone}`}>
                          {code}
                        </button>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        {board.rows.length === 0 && <p className="p-4 text-sm text-ink-muted">Belum ada kendaraan terdaftar.</p>}
      </div>

      {board.unassigned.length > 0 && (
        <Card title="Booking belum punya plat">
          <div className="flex flex-wrap gap-2">
            {board.unassigned.map((b) => (
              <button key={b.booking_id} type="button" onClick={() => onOpenDetail(b.booking_id)} className="border border-line rounded-lg px-3 py-2 text-sm cursor-pointer">
                {b.booking_id} · {b.customer_name} · {b.start_date}
              </button>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
