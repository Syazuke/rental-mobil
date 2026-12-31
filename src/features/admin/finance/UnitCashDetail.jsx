"use client";

import { unitCash } from "@/lib/domain/unitCash";
import { formatRupiah } from "@/lib/utils/format";

export default function UnitCashDetail({ unit, bookings, rows, first, last }) {
  const d = unitCash({ unit, bookings, rows, first, last });
  return (
    <div className="col-span-full order-last border border-line rounded-xl p-3 space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {[["Pemasukan", d.income], ["Pengeluaran", d.expense], ["Selisih", d.net]].map(([label, value]) => (
          <div key={label}>
            <span className="block text-xs text-ink-muted">{label}</span>
            <b className={value < 0 ? "text-danger-text" : "text-ink"}>{formatRupiah(value)}</b>
          </div>
        ))}
      </div>
      {d.plates.length > 0 && (
        <ul className="text-xs text-ink-muted space-y-1">
          {d.plates.map((p) => <li key={p.plate}><b className="text-ink">{p.plate}</b>: masuk {formatRupiah(p.income)}, keluar {formatRupiah(p.expense)}</li>)}
        </ul>
      )}
      <ul className="divide-y divide-line-subtle max-h-64 overflow-y-auto text-xs">
        {d.rows.map((r) => (
          <li key={r.id} className="flex justify-between gap-3 py-1.5">
            <span className="min-w-0 text-ink-muted">{r.trx_date} &bull; {r.category} &bull; {r.booking_id || r.plate}{r.description && ` • ${r.description}`}</span>
            <b className={`whitespace-nowrap ${r.value < 0 ? "text-danger-text" : "text-ink"}`}>{formatRupiah(r.value)}</b>
          </li>
        ))}
      </ul>
      {!d.rows.length && <p className="text-xs text-ink-muted">Belum ada uang masuk atau keluar pada periode ini.</p>}
      <p className="text-[11px] text-ink-muted">Berdasarkan tanggal transaksi. Gaji, honor sopir, biaya kantor, penyusutan, dan pokok angsuran tidak termasuk.</p>
    </div>
  );
}
