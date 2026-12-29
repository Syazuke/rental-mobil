"use client";

import { useCallback, useEffect, useState } from "react";
import FinanceCharts from "./FinanceCharts";
import { useRental } from "@/context/RentalContext";
import FinanceExtras from "./FinanceExtras";
import { api } from "@/lib/utils/api";
import { downloadFinanceReport } from "@/lib/domain/financeExport";
import { formatRupiah } from "@/lib/utils/format";
import { billing, BOOKING_REQUIRED, CATEGORIES, OWNER_CATEGORIES, EXPENSES, OLD_DP, summarize } from "@/lib/domain/finance";

const URL = "/api/admin/finance";
const FIELD = "bg-elevated border border-line rounded-lg px-3 py-2 text-sm text-ink placeholder:text-ink-subtle min-w-0";
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

export function Table({ title, head, rows }) {
  return (
    <section className="bg-surface border border-line rounded-2xl p-4 card-shadow">
      <h2 className="font-bold text-ink mb-3">{title}</h2>
      <div className="overflow-x-auto">
        <table className={`${head.length > 2 ? "stack-table " : ""}w-full text-sm`}>
          <thead className="text-ink-muted text-left">
            <tr>{head.map((h) => <th key={h} className="py-2 pr-4">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map(({ key, cells, muted }) => (
              <tr key={key} className={`border-t border-line-subtle ${muted ? "opacity-40 line-through" : ""}`}>
                {cells.map((c, i) => <td key={i} data-label={head[i]} className="py-2 pr-4">{c || c === 0 ? <div className="min-w-0">{c}</div> : null}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && <p className="text-sm text-ink-subtle pt-2">Belum ada data.</p>}
    </section>
  );
}

export default function FinanceTab({ section, role, title, bookings, showToast }) {
  const [rows, setRows] = useState([]);
  const [month, setMonth] = useState(today().slice(0, 7));
  const [form, setForm] = useState({ trx_date: today(), category: "DP", booking_id: "", method: "Transfer", amount: "", description: "" });
  const [more, setMore] = useState({ extras: [], payroll: [] });
  const [saving, setSaving] = useState(false);
  const { reload, business } = useRental();

  const load = useCallback(() => api(URL).then((d) => { setRows(d.rows); setMore(d); }).catch((e) => showToast(e.message, "error")), [showToast]);
  useEffect(() => { load(); }, []);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function send(body, done) {
    setSaving(true);
    try {
      await api(URL, "POST", body);
      await load();
      await reload();
      done?.();
      showToast("Transaksi tersimpan.");
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setSaving(false);
    }
  }

  function submit(e) {
    e.preventDefault();
    send({ ...form, amount: Number(form.amount) }, () => setForm({ ...form, amount: "", description: "", booking_id: "" }));
  }

  function cancel(id) {
    const reason = window.prompt("Alasan batal:");
    if (reason?.trim()) send({ cancel_id: id, reason });
  }

  const owner = role === "owner";
  const canExport = owner ? section === "finance" : ["transactions", "bills"].includes(section);
  const categories = owner ? CATEGORIES : CATEGORIES.filter((c) => !OWNER_CATEGORIES.includes(c));
  const s = summarize(rows, month);
  const cards = [["Pendapatan sewa", s.income], ["Total pengeluaran", s.expense], ["Selisih kas operasional", s.profit], ["Saldo awal", s.opening], ["Di luar laba", s.other], ["Saldo tunai", s.cash], ["Saldo bank", s.bank], ["Saldo akhir", s.closing]];
  const bills = bookings.map((b) => ({ ...b, ...billing(b, rows, more.extras) })).filter((b) => b.due > 0);

  return (
    <div className="space-y-5 text-ink">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">{title}</h1>
        <div className="flex flex-wrap gap-2">
          <input type="month" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} className={FIELD} />
          {canExport && <button onClick={() => downloadFinanceReport({ ...more, role, rows, bookings, month, businessName: business.business_name })} className="bg-brand hover:bg-brand-hover text-brand-fg font-bold rounded-lg px-4 py-2 text-sm cursor-pointer">Export Excel</button>}
        </div>
      </div>
      {section === "finance" && (
        <>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {cards.map(([label, value]) => (
          <div key={label} className="bg-surface border border-line rounded-2xl p-3 sm:p-4 card-shadow">
            <div className="text-xs text-ink-muted">{label}</div>
            <div className="text-base sm:text-lg font-bold text-brand-text break-words">{formatRupiah(value)}</div>
          </div>
        ))}
      </div>
      <FinanceCharts rows={rows} month={month} />
        </>
      )}
      {section === "transactions" && (
        <>
      <form onSubmit={submit} className="bg-surface border border-line rounded-2xl p-4 grid sm:grid-cols-2 xl:grid-cols-3 gap-3 card-shadow">
        <input type="date" required value={form.trx_date} onChange={set("trx_date")} className={FIELD} />
        <select value={form.category} onChange={set("category")} className={FIELD}>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={form.booking_id} onChange={set("booking_id")} required={BOOKING_REQUIRED.includes(form.category)} className={FIELD}>
          <option value="">Kode booking</option>
          {bookings.map((b) => <option key={b.booking_id} value={b.booking_id}>{b.booking_id} · {b.customer_name}</option>)}
        </select>
        {form.category !== OLD_DP && (
          <select value={form.method} onChange={set("method")} className={FIELD}>
            <option>Transfer</option>
            <option>Tunai</option>
          </select>
        )}
        <input type="number" min="1" required placeholder="Jumlah (Rp)" value={form.amount} onChange={set("amount")} className={FIELD} />
        <input placeholder="Keterangan" value={form.description} onChange={set("description")} className={FIELD} />
        <button disabled={saving} className="bg-brand hover:bg-brand-hover text-brand-fg font-bold rounded-lg px-4 py-2 text-sm disabled:opacity-50 cursor-pointer">Simpan transaksi</button>
      </form>
      <Table
        title="Buku Transaksi"
        head={["Tanggal", "Kategori", "Booking", "Keterangan", "Metode", "Jumlah", ""]}
        rows={rows.filter((r) => r.trx_date.startsWith(month)).map((r) => ({
          key: r.id,
          muted: Boolean(r.cancel_reason),
          cells: [r.trx_date, r.category, r.booking_id || "-", r.cancel_reason ? `Batal oleh ${r.cancelled_by || "-"}: ${r.cancel_reason}` : r.description, r.method, formatRupiah(r.amount), !r.cancel_reason && <button onClick={() => cancel(r.id)} className="text-danger-text cursor-pointer">Batalkan</button>],
        }))}
      />
        </>
      )}
      {section === "bills" && (
        <>
      <Table
        title="Tagihan Belum Lunas"
        head={["Booking", "Penyewa", "Total", "Dibayar", "Sisa"]}
        rows={bills.map((b) => ({ key: b.booking_id, cells: [b.booking_id, b.customer_name, formatRupiah(b.total), formatRupiah(b.paid), formatRupiah(b.due)] }))}
      />
        </>
      )}
      <FinanceExtras section={section} bookings={bookings} rows={rows} extras={more.extras} payroll={more.payroll} month={month} send={send} />
      {section === "finance" && <Table title="Rincian Pengeluaran" head={["Kategori", "Jumlah"]} rows={EXPENSES.map((c) => ({ key: c, cells: [c, formatRupiah(s.expenses[c])] }))} />}
    </div>
  );
}
